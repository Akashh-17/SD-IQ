-- Publishes a finished interview in ONE transaction: the interview row is
-- marked COMPLETED together with its whiteboard and report. Either all three
-- are saved or none are, so history can never show a completed interview
-- whose report is missing.
--
-- Called by the backend (service role only) via supabase.rpc().

create or replace function public.complete_interview(
  p_interview_id       text,
  p_user_id            uuid,
  p_title              text,
  p_difficulty         text,
  p_problem_difficulty text,
  p_overall_score      numeric,
  p_completed_at       timestamptz,
  p_graph              jsonb,
  p_analysis           jsonb,
  p_report             jsonb,
  p_transcript         jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.interviews as i (
    interview_id, user_id, title, difficulty, problem_difficulty,
    status, overall_score, completed_at
  )
  values (
    p_interview_id, p_user_id, p_title, p_difficulty, p_problem_difficulty,
    'COMPLETED', p_overall_score, p_completed_at
  )
  on conflict (interview_id) do update set
    title              = excluded.title,
    difficulty         = excluded.difficulty,
    problem_difficulty = excluded.problem_difficulty,
    status             = 'COMPLETED',
    overall_score      = excluded.overall_score,
    completed_at       = excluded.completed_at
  -- Never move an interview to a different owner.
  where i.user_id = excluded.user_id
  returning i.id into v_id;

  if v_id is null then
    raise exception 'Interview % belongs to another user', p_interview_id
      using errcode = '42501';
  end if;

  insert into public.graphs (interview_id, graph, analysis)
  values (v_id, p_graph, p_analysis)
  on conflict (interview_id) do update set
    graph    = excluded.graph,
    analysis = excluded.analysis;

  insert into public.reports (
    interview_id, summary, strengths, weaknesses, recommendations,
    stage_breakdown, transcript, report
  )
  values (
    v_id,
    coalesce(p_report->>'summary', ''),
    coalesce(p_report->'strengths', '[]'::jsonb),
    coalesce(p_report->'weaknesses', '[]'::jsonb),
    coalesce(p_report->'recommendations', '[]'::jsonb),
    coalesce(p_report->'stageBreakdown', '[]'::jsonb),
    coalesce(p_transcript, '[]'::jsonb),
    p_report
  )
  on conflict (interview_id) do update set
    summary         = excluded.summary,
    strengths       = excluded.strengths,
    weaknesses      = excluded.weaknesses,
    recommendations = excluded.recommendations,
    stage_breakdown = excluded.stage_breakdown,
    transcript      = excluded.transcript,
    report          = excluded.report;

  return v_id;
end;
$$;

revoke all on function public.complete_interview(
  text, uuid, text, text, text, numeric, timestamptz, jsonb, jsonb, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.complete_interview(
  text, uuid, text, text, text, numeric, timestamptz, jsonb, jsonb, jsonb, jsonb
) to service_role;

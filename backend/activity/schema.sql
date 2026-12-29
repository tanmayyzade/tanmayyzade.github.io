CREATE TABLE public.visitor_activity (
  recorded_at timestamptz NOT NULL DEFAULT now(),
  visitor_number bigint CHECK (visitor_number > 0),
  activity text NOT NULL CHECK (activity IN ('visit', 'stamp_download')),
  shared_stamp_name text CHECK (activity = 'stamp_download' AND length(shared_stamp_name) BETWEEN 1 AND 32),
  event_id uuid PRIMARY KEY
);

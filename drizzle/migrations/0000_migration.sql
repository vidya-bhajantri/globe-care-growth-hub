
CREATE TABLE public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  country text NOT NULL,
  category text NOT NULL,
  contact_method text NOT NULL DEFAULT 'Email',
  message text,
  preferred_language text DEFAULT 'English',
  status text NOT NULL DEFAULT 'New',
  source text NOT NULL DEFAULT 'Website',
  last_contacted_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX enquiries_created_idx ON public.enquiries (created_at desc);
CREATE INDEX enquiries_status_idx ON public.enquiries (status);
GRANT INSERT ON public.enquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enquiries TO authenticated;
GRANT ALL ON public.enquiries TO service_role;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can submit enquiries" ON public.enquiries FOR INSERT TO anon WITH CHECK (status = 'New' AND length(name) <= 100 AND length(email) <= 255 AND coalesce(length(message),0) <= 2000);
CREATE POLICY "Staff insert" ON public.enquiries FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff read" ON public.enquiries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff update" ON public.enquiries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff delete" ON public.enquiries FOR DELETE TO authenticated USING (true);

CREATE TABLE public.quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  category text NOT NULL,
  estimated_cost_usd integer NOT NULL,
  included_services text[] NOT NULL DEFAULT '{}',
  stay_days integer NOT NULL DEFAULT 0,
  valid_until date NOT NULL,
  accreditation text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quotations TO authenticated;
GRANT ALL ON public.quotations TO service_role;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff all quotations" ON public.quotations FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.travel_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  destination text NOT NULL,
  consultation_status text NOT NULL DEFAULT 'Pending',
  visa_checklist jsonb NOT NULL DEFAULT '{"passport":false,"invitation_letter":false,"photos":false,"bank_statement":false,"travel_insurance":false}',
  accommodation text NOT NULL DEFAULT 'Not booked',
  airport_pickup text NOT NULL DEFAULT 'Not arranged',
  travel_status text NOT NULL DEFAULT 'Planning',
  arrival_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.travel_cases TO authenticated;
GRANT ALL ON public.travel_cases TO service_role;
ALTER TABLE public.travel_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff all travel" ON public.travel_cases FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  platform text NOT NULL,
  objective text NOT NULL,
  reach integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  enquiries_generated integer NOT NULL DEFAULT 0,
  content text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaigns TO authenticated;
GRANT ALL ON public.campaigns TO service_role;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff all campaigns" ON public.campaigns FOR ALL TO authenticated USING (true) WITH CHECK (true);

INSERT INTO public.enquiries (name,email,country,category,contact_method,message,preferred_language,status,source,last_contacted_at,created_at) VALUES
('Amara Okafor','amara.demo@example.com','Nigeria','Orthopedics','WhatsApp','Looking for information about knee consultation options and travel support.','English','New','Website',NULL, now() - interval '2 days'),
('Omar Al-Rashid','omar.demo@example.com','Oman','Cardiology','Email','Would like to understand the consultation process and accommodation options.','Arabic','Contacted','Instagram', now() - interval '12 days', now() - interval '20 days'),
('Sarah Mitchell','sarah.demo@example.com','United Kingdom','Dental Care','Phone','Interested in cost estimates for dental treatment packages.','English','Converted','Google Ads', now() - interval '5 days', now() - interval '40 days'),
('Dmitri Volkov','dmitri.demo@example.com','Kazakhstan','Fertility','Email','Need information on clinic consultations and visa documents.','Russian','Contacted','Facebook', now() - interval '9 days', now() - interval '25 days'),
('Fatima Hassan','fatima.demo@example.com','Kenya','Oncology','WhatsApp',NULL,'English','New','Website',NULL, now() - interval '8 days'),
('Liam Chen','liam.demo@example.com','Australia','Cosmetic Surgery','Email','Comparing hospitals and package inclusions.','English','Converted','Referral', now() - interval '15 days', now() - interval '70 days'),
('Nadia Rahman','nadia.demo@example.com','Bangladesh','Orthopedics','Phone','Requesting quotation comparison for two hospitals.','Bengali','New','Website',NULL, now() - interval '1 day'),
('Carlos Mendes','carlos.demo@example.com','Mozambique','Cardiology','WhatsApp','Need help with airport pickup and stay arrangements.','Portuguese','Contacted','Instagram', now() - interval '3 days', now() - interval '35 days'),
('Aisha Bello','aisha.demo@example.com','Ghana','Dental Care','Email','Wants details about consultation scheduling.','English','Converted','Google Ads', now() - interval '20 days', now() - interval '95 days'),
('Yusuf Karimov','yusuf.demo@example.com','Uzbekistan','Neurology','Email',NULL,'Russian','New','Facebook',NULL, now() - interval '14 days'),
('Emily Johnson','emily.demo@example.com','United States','Cosmetic Surgery','Email','Interested in recovery stay accommodation options.','English','Contacted','Website', now() - interval '18 days', now() - interval '60 days'),
('Hamza Siddiqui','hamza.demo@example.com','UAE','Orthopedics','WhatsApp','Looking for package inclusions and quotation validity.','Arabic','Converted','Referral', now() - interval '30 days', now() - interval '120 days'),
('Grace Mwangi','grace.demo@example.com','Tanzania','Fertility','Phone','Asking about travel coordination support.','Swahili','New','Instagram',NULL, now() - interval '4 days'),
('Ivan Petrov','ivan.demo@example.com','Russia','Oncology','Email','Need consultation coordination support.','Russian','Contacted','Google Ads', now() - interval '25 days', now() - interval '80 days'),
('Mei Tanaka','mei.demo@example.com','Japan','Dental Care','Email','Comparing dental package quotations.','Japanese','Converted','Website', now() - interval '10 days', now() - interval '150 days');

INSERT INTO public.quotations (hospital_name,city,country,category,estimated_cost_usd,included_services,stay_days,valid_until,accreditation,notes) VALUES
('Demo Horizon Hospital','Chennai','India','Orthopedics',6800,ARRAY['Consultation','Hospital stay','Physiotherapy sessions','Airport pickup'],10, current_date + 30,'Sample accreditation','Fictional demo quotation'),
('Demo Bluewater Medical Centre','Bangkok','Thailand','Orthopedics',9200,ARRAY['Consultation','Hospital stay','Interpreter','Hotel 5 nights'],12, current_date + 14,'Sample accreditation','Fictional demo quotation'),
('Demo Anatolia Health Campus','Istanbul','Turkey','Orthopedics',8100,ARRAY['Consultation','Hospital stay','Airport pickup','Interpreter'],9, current_date - 2,'Sample accreditation','Fictional demo quotation — expired'),
('Demo Lotus Heart Institute','Bengaluru','India','Cardiology',7400,ARRAY['Consultation','Diagnostics package','Hospital stay'],8, current_date + 45,'Sample accreditation','Fictional demo quotation'),
('Demo Straits Care Hospital','Kuala Lumpur','Malaysia','Cardiology',11800,ARRAY['Consultation','Hospital stay','Hotel 7 nights','Interpreter','Airport pickup'],14, current_date + 21,'Sample accreditation','Fictional demo quotation'),
('Demo Smile Coast Dental','Antalya','Turkey','Dental Care',2900,ARRAY['Consultation','Hotel 6 nights','Airport pickup'],6, current_date + 60,'Sample accreditation','Fictional demo quotation'),
('Demo Pearl Dental Studio','Budapest','Hungary','Dental Care',3600,ARRAY['Consultation','Hotel 5 nights'],5, current_date + 10,'Sample accreditation','Fictional demo quotation');

INSERT INTO public.travel_cases (patient_name,destination,consultation_status,visa_checklist,accommodation,airport_pickup,travel_status,arrival_date) VALUES
('Sarah Mitchell','Antalya, Turkey','Confirmed','{"passport":true,"invitation_letter":true,"photos":true,"bank_statement":true,"travel_insurance":true}','Booked','Scheduled','Travelling', current_date + 3),
('Liam Chen','Bangkok, Thailand','Confirmed','{"passport":true,"invitation_letter":true,"photos":true,"bank_statement":false,"travel_insurance":true}','Booked','Scheduled','Documents in progress', current_date + 12),
('Hamza Siddiqui','Chennai, India','Completed','{"passport":true,"invitation_letter":true,"photos":true,"bank_statement":true,"travel_insurance":true}','Checked out','Completed','Returned home', current_date - 20),
('Aisha Bello','Budapest, Hungary','Scheduled','{"passport":true,"invitation_letter":false,"photos":true,"bank_statement":false,"travel_insurance":false}','Shortlisted','Not arranged','Planning', current_date + 30);

INSERT INTO public.campaigns (name,platform,objective,reach,clicks,enquiries_generated,created_at) VALUES
('Dental Smile Journeys','Instagram','Awareness',18400,920,14, now() - interval '60 days'),
('Ortho Care Abroad','Facebook','Lead generation',22100,1310,21, now() - interval '45 days'),
('Heart Health Travel Guide','Google Ads','Website traffic',15800,1740,18, now() - interval '30 days'),
('Recovery Stay Email Series','Email','Re-engagement',4200,610,9, now() - interval '15 days'),
('Patient Stories (demo)','LinkedIn','Trust building',7600,380,5, now() - interval '7 days');

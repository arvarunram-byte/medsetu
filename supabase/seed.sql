-- MedSetu seed data. Hospital names are placeholders — replace with signed partners.

insert into treatments (slug, name, category, description, typical_stay_days, us_price_usd, india_price_inr) values
('coronary-artery-bypass', 'Coronary Artery Bypass Graft (CABG)', 'Cardiac', 'Bypass surgery for blocked coronary arteries, performed at NABH-accredited cardiac centres with dedicated cardiac ICUs.', 12, 150000, 550000),
('hip-replacement', 'Total Hip Replacement', 'Orthopaedic', 'Total hip arthroplasty using imported implants, with physiotherapy and mobility support built into the stay.', 10, 60000, 320000),
('knee-replacement', 'Total Knee Replacement', 'Orthopaedic', 'Total knee arthroplasty, single or both knees, with structured rehabilitation before discharge.', 10, 55000, 300000),
('spinal-fusion', 'Spinal Fusion Surgery', 'Orthopaedic', 'Decompression and fusion for degenerative spine conditions, with imaging review before travel.', 12, 120000, 450000),
('cataract-surgery', 'Cataract Surgery (both eyes)', 'Ophthalmology', 'Phacoemulsification with premium intraocular lenses, usually a same-week outpatient journey.', 4, 8000, 60000),
('dental-implants', 'Dental Implants (full arch)', 'Dental', 'Full-arch implant restoration across two visits, with digital planning and a local follow-up partner list.', 8, 45000, 220000),
('cosmetic-rhinoplasty', 'Rhinoplasty', 'Cosmetic', 'Cosmetic nose surgery at accredited centres; results vary by individual and are discussed at consult.', 8, 15000, 180000),
('liver-transplant-eval', 'Liver Transplant Evaluation & Surgery', 'Transplant', 'Full transplant work-up and surgery at licensed transplant centres, including donor coordination.', 30, 800000, 2200000);

insert into hospitals (slug, name, city, accreditations, description) values
('placeholder-metro-heart', 'Placeholder Metro Heart Institute', 'Gurugram', '{"JCI","NABH"}', 'Placeholder partner — multi-speciality cardiac centre. To be replaced with a signed partner hospital.'),
('placeholder-city-ortho', 'Placeholder City Orthopaedic Hospital', 'Mumbai', '{"NABH"}', 'Placeholder partner — joint replacement and spine unit. To be replaced with a signed partner hospital.'),
('placeholder-lakeside', 'Placeholder Lakeside Multispeciality', 'Bengaluru', '{"JCI","NABH"}', 'Placeholder partner — multispeciality hospital with an international patient wing. To be replaced with a signed partner hospital.'),
('placeholder-riverside', 'Placeholder Riverside Eye & Dental', 'Chennai', '{"NABH"}', 'Placeholder partner — ophthalmology and dental speciality centre. To be replaced with a signed partner hospital.');

insert into hospital_treatments (hospital_id, treatment_id, price_inr, stay_days)
select h.id, t.id, t.india_price_inr, t.typical_stay_days
from treatments t
join hospitals h on true
where (t.category = 'Cardiac' and h.slug = 'placeholder-metro-heart')
   or (t.category = 'Orthopaedic' and h.slug = 'placeholder-city-ortho')
   or (h.slug = 'placeholder-lakeside')
   or (t.category in ('Ophthalmology', 'Dental') and h.slug = 'placeholder-riverside');

-- ------------------------------------------------------------
-- Demo users. Run once, then change these passwords immediately
-- in Supabase Dashboard → Authentication.
--   admin@medsetu.example   / ChangeMe#2025  (admin)
--   staff@medsetu.example   / ChangeMe#2025  (staff)
--   patient@medsetu.example / ChangeMe#2025  (patient)
-- The on_auth_user_created trigger creates profiles and patients rows;
-- this block only promotes the staff accounts.
-- ------------------------------------------------------------
-- After signing up the three users in the dashboard (or via /signup), run:
--   update profiles set role = 'admin' where email = 'admin@medsetu.example';
--   update profiles set role = 'staff' where email = 'staff@medsetu.example';
-- The demo patient's country:
--   update patients set country = 'United Kingdom'
--   where profile_id = (select id from profiles where email = 'patient@medsetu.example');

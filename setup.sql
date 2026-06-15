-- Run this SQL in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/whpooaduyppwvnsswefg/sql/new

-- ─── Articles Table ───────────────────────────────────────────────────────────
create table if not exists articles (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  excerpt     text,
  content     text,
  category    text,
  author      text,
  image_url   text,
  reading_time int,
  published_at timestamptz default now(),
  created_at  timestamptz default now()
);

-- ─── Bookmarks Table ──────────────────────────────────────────────────────────
create table if not exists bookmarks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  article_id  uuid references articles(id) on delete cascade,
  created_at  timestamptz default now(),
  unique(user_id, article_id)
);

-- ─── Enable Row Level Security ────────────────────────────────────────────────
alter table articles enable row level security;
alter table bookmarks enable row level security;

-- ─── Articles: Public read ────────────────────────────────────────────────────
create policy "Anyone can read articles"
  on articles for select using (true);

-- ─── Bookmarks: Users manage their own ───────────────────────────────────────
create policy "Users can read own bookmarks"
  on bookmarks for select using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
  on bookmarks for insert with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
  on bookmarks for delete using (auth.uid() = user_id);

-- ─── Seed Articles ────────────────────────────────────────────────────────────
insert into articles (title, excerpt, content, category, author, image_url, reading_time, published_at) values

('Global Markets Rally as Inflation Data Comes in Below Expectations',
 'Stock markets around the world surged on Thursday after the latest consumer price index showed inflation cooling faster than anticipated.',
 E'Stock markets around the world surged on Thursday after the latest consumer price index data showed inflation cooling faster than anticipated, raising hopes for Federal Reserve interest rate cuts later this year.\n\nThe S&P 500 climbed 2.3% to close at a record high, while the Nasdaq Composite jumped 3.1% — its biggest single-day gain in over a year. European and Asian markets also closed sharply higher.\n\nThe Bureau of Labor Statistics reported that the Consumer Price Index rose just 2.1% year-over-year in May, down from 2.8% in April, and well below economist forecasts of 2.5%.\n\n"This is exactly the kind of data the Fed needed to see," said Janet Yellen, former Treasury Secretary. "It gives the central bank room to begin easing monetary policy without reigniting inflation."\n\nFutures markets quickly repriced, with traders now betting on a 75% probability that the Federal Reserve will cut rates at its September meeting — up from just 30% a week ago.\n\nBond yields fell sharply in response, with the 10-year Treasury yield dropping to 3.8%, its lowest level since early 2024. The US dollar also weakened against major currencies.',
 'BUSINESS', 'Sarah Mitchell', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80', 5, now() - interval '1 hour'),

('OpenAI Releases GPT-5 with Unprecedented Reasoning Capabilities',
 'The artificial intelligence company has unveiled its most advanced language model yet, featuring enhanced multi-step reasoning and real-time internet access.',
 E'OpenAI has released GPT-5, its most powerful artificial intelligence model to date, featuring dramatically improved reasoning capabilities and the ability to browse the internet in real time.\n\nThe model, which becomes available to ChatGPT Plus subscribers immediately, can solve complex multi-step problems across mathematics, coding, science, and law with a level of accuracy that rivals domain experts.\n\n"GPT-5 represents a fundamental leap forward," said Sam Altman, OpenAI''s chief executive. "For the first time, we have a model that can reason through problems the way a knowledgeable human would."\n\nIn internal benchmarks, GPT-5 scored in the 95th percentile on the bar exam, 97th percentile on medical licensing exams, and achieved near-perfect scores on graduate-level mathematics competitions.\n\nThe model also introduces a new "deep thinking" mode that allows it to pause, reconsider intermediate steps, and correct its own mistakes before providing a final answer — dramatically reducing hallucinations.',
 'TECHNOLOGY', 'James Chen', 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80', 4, now() - interval '2 hours'),

('Senate Reaches Historic Climate Agreement Ahead of UN Summit',
 'In a rare display of bipartisan cooperation, senators from both parties have agreed on a sweeping climate bill that would reduce carbon emissions by 60% by 2035.',
 E'The United States Senate passed a landmark climate bill on Wednesday with an unexpected wave of bipartisan support, setting the country on a path to dramatically reduce greenhouse gas emissions over the next decade.\n\nThe Climate Security and Clean Energy Act, which passed 67-33, commits the United States to reducing carbon emissions by 60% from 2005 levels by 2035 — the most ambitious domestic climate target ever enacted into law.\n\n"Today we proved that Washington can still work," said Senate Majority Leader Chuck Schumer after the vote. "This is the most consequential climate legislation in American history."\n\nThe bill allocates $400 billion over ten years for clean energy incentives, electric vehicle infrastructure, grid modernization, and climate resilience programs for communities most at risk from rising seas and extreme weather.\n\nEnvironmental groups celebrated the passage while noting that even greater ambition would be needed to limit global warming to 1.5 degrees Celsius.',
 'POLITICS', 'Emma Rodriguez', 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&q=80', 6, now() - interval '3 hours'),

('India Wins T20 World Cup in Dramatic Final Against Australia',
 'A last-over thriller in Barbados saw India clinch their second World Cup title as Jasprit Bumrah took two wickets in the final over.',
 E'India clinched the ICC T20 World Cup title on Saturday in one of the most dramatic finals in the tournament''s history, defeating Australia by three runs in Barbados to claim their second T20 world title.\n\nChasing 177 for victory, Australia needed 16 runs off the final over with two wickets in hand. But Jasprit Bumrah — the tournament''s highest wicket-taker — produced a masterclass of death bowling, conceding only 12 runs while taking two crucial wickets.\n\nThe crowd of 28,000 at the Kensington Oval erupted as India''s fielders and bench poured onto the pitch in celebration, with captain Rohit Sharma lifting the golden trophy for the first time as skipper.\n\n"This is the greatest feeling of my life," said Rohit Sharma. "This team showed incredible character throughout the tournament and I couldn''t be more proud."\n\nVirat Kohli, who had announced before the tournament that this would be his final T20 World Cup, was named Player of the Tournament after scoring 303 runs at an average of 60.6.',
 'SPORTS', 'Raj Patel', 'https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80', 3, now() - interval '4 hours'),

('Breakthrough Gene Therapy Eliminates Cancer in Clinical Trials',
 'Researchers have announced that a new gene editing therapy has shown a 94% success rate in eliminating certain types of aggressive cancers in Phase III clinical trials.',
 E'Scientists at the Institute for Advanced Cancer Research announced on Tuesday that a revolutionary gene editing therapy has demonstrated a 94% complete response rate in patients with certain aggressive blood cancers — a result that leading oncologists are calling a potential turning point in cancer treatment.\n\nThe therapy, which uses a modified form of CRISPR gene editing to reprogram a patient''s own immune cells to recognize and destroy cancer cells, was tested on 340 patients with relapsed or refractory large B-cell lymphoma — a cancer that typically has very poor outcomes after standard treatments fail.\n\nOf the 340 patients, 320 achieved complete remission, meaning no detectable cancer was found after treatment. At the 24-month follow-up, 78% remained in remission.\n\n"We have never seen results like this in a blood cancer this aggressive," said Dr. Jennifer Walsh, lead investigator of the trial. "For patients who had no good options left, this therapy is genuinely life-changing."\n\nThe FDA has granted the therapy breakthrough designation and an accelerated approval review, with a decision expected within six months.',
 'SCIENCE', 'Dr. Lisa Park', 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80', 7, now() - interval '5 hours'),

('SpaceX Successfully Completes First Crewed Mars Flyby Mission',
 'In a landmark moment for human space exploration, four astronauts have completed a historic flyby of Mars aboard the Starship spacecraft.',
 E'Four astronauts aboard SpaceX''s Starship spacecraft completed a historic flyby of Mars on Friday, coming within 300 kilometers of the red planet''s surface before beginning the six-month return journey to Earth.\n\nThe mission, dubbed Ares I, marks the closest humans have ever come to Mars and represents the most significant milestone in deep space exploration since the Apollo moon landings more than half a century ago.\n\n"We are looking at Mars right now," mission commander Sarah Okonkwo said during a live video feed from the spacecraft. "It is breathtaking. It is humbling. And it makes me more determined than ever that humans will walk on this planet within a decade."\n\nThe crew spent 72 hours in Mars orbit, conducting detailed scientific observations of the planet''s surface, atmosphere, and magnetic field while testing the life support systems that will be needed for a future landing mission.\n\nThe crew is expected to splash down in the Pacific Ocean in February, completing a round trip of approximately 500 million kilometers.',
 'SCIENCE', 'Mark Thompson', 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80', 8, now() - interval '6 hours'),

('WHO Declares New Influenza Strain a Global Health Emergency',
 'The World Health Organization has raised its alert level to the highest tier following rapid spread of a novel influenza variant across 40 countries in 14 days.',
 E'The World Health Organization declared a Public Health Emergency of International Concern on Thursday after a novel influenza variant designated H5N3 spread to 40 countries across six continents in just 14 days, the fastest international spread of any respiratory virus since COVID-19.\n\nThe declaration — the highest alert level the WHO can issue — triggers immediate coordination mechanisms that allow member states to accelerate vaccine development, share medical countermeasures, and implement travel health measures.\n\n"The speed of spread is deeply concerning," said WHO Director-General Dr. Tedros Adhanom Ghebreyesus at an emergency press conference in Geneva. "We are asking all countries to activate their pandemic preparedness plans immediately."\n\nThe H5N3 variant appears to have originated in Southeast Asia in late autumn before spreading rapidly through air travel networks. Unlike previous avian influenza strains, H5N3 shows clear evidence of efficient human-to-human transmission.\n\nSeveral pharmaceutical companies have already begun work on a targeted vaccine and have indicated that initial doses could be available for clinical trials within 90 days.',
 'HEALTH', 'Dr. Anita Sharma', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80', 5, now() - interval '7 hours'),

('Apple Unveils Holographic iPhone with Neural Interface Technology',
 'The tech giant has announced its most revolutionary product to date — a holographic display device that can be controlled by thought.',
 E'Apple unveiled what it is calling the most revolutionary product in its history on Monday — the iPhone X Vision, a holographic display device capable of projecting three-dimensional images into the air and controlled through a proprietary neural interface worn as a lightweight headband.\n\nThe device, which Apple CEO Tim Cook described as "the next great leap in personal computing," projects images at 8K resolution per eye with zero latency and can track eye movement, hand gestures, and neural impulses simultaneously.\n\nThe neural interface — a thin band worn around the head — reads electrical signals from the brain''s motor cortex using 128 sensors, allowing users to control apps, type messages, and navigate menus using only their thoughts.\n\n"We always said that the best computer is the one that gets out of your way," said Cook during the announcement at Apple''s Cupertino headquarters. "Today, we remove the last barrier between you and your ideas."\n\nThe iPhone X Vision will be priced starting at $2,999 and is expected to ship in limited quantities by the holiday season.',
 'TECHNOLOGY', 'Jennifer Walsh', 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80', 4, now() - interval '8 hours'),

('EU Passes Landmark Digital Privacy Law Targeting Big Tech',
 'The European Parliament has unanimously passed the Digital Rights Act, which imposes strict data collection limits and gives users complete ownership of their digital footprint.',
 E'The European Parliament voted unanimously on Wednesday to pass the Digital Rights Act — the most sweeping digital privacy legislation ever enacted — fundamentally changing how technology companies collect, store, and monetise personal data across the European Union.\n\nThe law, which will take effect in all 27 EU member states in 18 months, gives citizens the right to demand a full account of all data held about them, the right to have that data permanently deleted, and — crucially — the right to receive a share of revenue generated from the use of their personal data.\n\n"Data is the oil of the 21st century," said European Commission President Ursula von der Leyen. "Today we say that this resource belongs to the people who create it."\n\nFor technology companies, the law creates significant obligations. Platforms with more than 10 million EU users must appoint a chief data rights officer, publish annual transparency reports, and submit to independent audits of their data practices.\n\nCompanies found in violation face fines of up to 10% of global annual revenue — a figure that would amount to tens of billions of euros for the largest platforms.',
 'WORLD', 'Helene Dubois', 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80', 6, now() - interval '9 hours'),

('Federal Reserve Signals Potential Rate Cut as Economy Cools',
 'Fed Chair Jerome Powell hinted at possible interest rate reductions in coming months as inflation continues to moderate and job market shows signs of easing.',
 E'Federal Reserve Chair Jerome Powell signaled on Friday that the central bank may be nearing a pivot to interest rate cuts, saying that recent economic data had given policymakers "greater confidence" that inflation was on a sustainable path back to the Fed''s 2% target.\n\nSpeaking at the annual Jackson Hole economic symposium in Wyoming, Powell said the time had come to "begin dialing back" the restrictive monetary policy stance the Fed has maintained since 2022, when it began its most aggressive rate-hiking campaign in four decades.\n\n"Inflation has declined significantly," Powell told central bankers and economists gathered at the conference. "The labor market has cooled from its previously overheated state. The time has come for policy to adjust."\n\nFinancial markets surged on the comments, with the S&P 500 jumping 1.8% and the Nasdaq rising 2.4%. Treasury yields fell sharply as investors priced in a higher probability of rate cuts beginning at the Fed''s September meeting.\n\nEconomists broadly welcomed the signal, though many cautioned that the path ahead remains uncertain.',
 'BUSINESS', 'David Kwon', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80', 5, now() - interval '10 hours'),

('New Study Reveals Exercise Reverses Brain Aging by 10 Years',
 'A landmark 20-year study tracking 12,000 adults found that regular aerobic exercise can measurably reverse cognitive decline associated with aging.',
 E'A landmark study published in the journal Nature Medicine on Thursday found that adults who engaged in regular aerobic exercise showed brain aging that was 10 years slower than sedentary peers — the strongest evidence yet that physical activity is one of the most powerful tools available for maintaining cognitive health.\n\nThe study, which tracked 12,000 adults over 20 years, used advanced MRI scanning and cognitive testing to measure brain structure and function. Participants who exercised for at least 150 minutes per week showed significantly greater grey matter volume, better white matter integrity, and substantially higher scores on tests of memory, attention, and executive function.\n\n"The magnitude of the effect genuinely surprised us," said Dr. Marcus Rodriguez, professor of neuroscience at Johns Hopkins University and lead author of the study. "We expected to see a benefit, but not one this large or this consistent across such a diverse population."\n\nThe findings held true across age groups, ethnicities, socioeconomic backgrounds, and even among people who only began exercising regularly after age 60.\n\n"It is never too late to start," said Dr. Rodriguez. "Even participants who began exercising in their 60s showed meaningful improvements in brain health within two years."',
 'HEALTH', 'Dr. Rachel Kim', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80', 6, now() - interval '11 hours'),

('Lionel Messi Announces Retirement from Professional Football',
 'The eight-time Ballon d''Or winner confirmed he will hang up his boots at the end of the current MLS season, ending a career spanning over two decades.',
 E'Lionel Messi, widely regarded as the greatest footballer in the history of the sport, announced on Thursday that he will retire from professional football at the conclusion of the current MLS season with Inter Miami, ending a career that redefined what was possible in the beautiful game.\n\nThe 38-year-old Argentine, who won eight Ballon d''Or awards, ten La Liga titles, four Champions League trophies, and the 2022 FIFA World Cup with Argentina, made the announcement in an emotional press conference at Inter Miami''s training facility in Fort Lauderdale.\n\n"My body and my heart are telling me that the time has come," Messi said, pausing frequently to compose himself. "Football has given me everything. I have tried to give everything back."\n\nThe announcement triggered an outpouring of tributes from across the world of football. FIFA President Gianni Infantino called Messi "the greatest player of all time, without any doubt." Former teammates and rivals alike posted emotional messages on social media.\n\nMessi will play his final competitive match on December 15 in Miami''s MLS Cup playoff game, which has already sold out its expanded 60,000-seat venue.',
 'SPORTS', 'Carlos Vega', 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80', 4, now() - interval '12 hours');

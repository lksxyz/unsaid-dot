-- 24 demo submissions with real-looking actors and named recipients.
-- Themes:
--   1. lover far away across the world
--   2. lover who has died
--   3. cannot move on from an ex
--   4. childhood friend now on the island across the water
--
-- Run with: psql "$DATABASE_URL" -f src/db/seed.sql
-- Safe to re-run: conflicts on actor id/token_hash and on slug are ignored.

BEGIN;

INSERT INTO actors (id, token_hash, status, created_at, last_seen_at)
VALUES
	('00000000-0000-4000-8000-000000000001', 'seed:actor-01', 'active', now() - interval '90 days', now() - interval '2 hours'),
	('00000000-0000-4000-8000-000000000002', 'seed:actor-02', 'active', now() - interval '74 days', now() - interval '1 day'),
	('00000000-0000-4000-8000-000000000003', 'seed:actor-03', 'active', now() - interval '61 days', now() - interval '3 days'),
	('00000000-0000-4000-8000-000000000004', 'seed:actor-04', 'active', now() - interval '45 days', now() - interval '5 hours'),
	('00000000-0000-4000-8000-000000000005', 'seed:actor-05', 'active', now() - interval '32 days', now() - interval '9 days'),
	('00000000-0000-4000-8000-000000000006', 'seed:actor-06', 'active', now() - interval '21 days', now() - interval '30 minutes'),
	('00000000-0000-4000-8000-000000000007', 'seed:actor-07', 'active', now() - interval '12 days', now() - interval '2 days'),
	('00000000-0000-4000-8000-000000000008', 'seed:actor-08', 'active', now() - interval '4 days', now() - interval '11 hours')
ON CONFLICT DO NOTHING;

INSERT INTO submissions (slug, actor_id, message, recipient, song, visibility, status, created_at)
VALUES
	-- 1. far away, across the world
	(
		'seed-far-rivers-and-roads',
		'00000000-0000-4000-8000-000000000001',
		'It''s 4 a.m. here and your afternoon there. I keep the phone face-up while I work, just in case.',
		'Maya',
		'{"id":"rivers-and-roads","title":"Rivers and Roads","artist":"The Head and the Heart","art":["#3a5a78","#16222e"]}'::jsonb,
		'public', 'published', now() - interval '24 days'
	),
	(
		'seed-far-monokrom',
		'00000000-0000-4000-8000-000000000003',
		'Aku sudah hafal jam bangunmu. Yang belum hafal itu cara berhenti menghitung hari sampai kita ketemu.',
		'Rani',
		'{"id":"monokrom","title":"Monokrom","artist":"Tulus","art":["#4c4540","#1c1917"]}'::jsonb,
		'public', 'published', now() - interval '23 days'
	),
	(
		'seed-far-wherever-you-are',
		'00000000-0000-4000-8000-000000000005',
		'君の朝が来るころ、こっちは夜。おやすみを言うタイミング、まだ下手なままだよ。',
		'美咲',
		'{"id":"wherever-you-are","title":"Wherever you are","artist":"ONE OK ROCK","art":["#3e5f6d","#16242a"]}'::jsonb,
		'public', 'published', now() - interval '22 days'
	),
	(
		'seed-far-je-te-laisserai-des-mots',
		'00000000-0000-4000-8000-000000000002',
		'On a le même ciel, jamais au même moment. Je crois que c''est ça qui m''épuise.',
		'Camille',
		'{"id":"je-te-laisserai-des-mots","title":"Je te laisserai des mots","artist":"Patrick Watson","art":["#5b6474","#20242c"]}'::jsonb,
		'public', 'published', now() - interval '21 days'
	),
	(
		'seed-far-kuzu-kuzu',
		'00000000-0000-4000-8000-000000000007',
		'Senin sabahın benim gecem. Aynı günü iki ayrı saatte yaşıyoruz ve hâlâ alışamadım.',
		'Elif',
		'{"id":"kuzu-kuzu","title":"Kuzu Kuzu","artist":"Tarkan","art":["#5a3f52","#231820"]}'::jsonb,
		'public', 'published', now() - interval '20 days'
	),
	(
		'seed-far-transatlanticism',
		'00000000-0000-4000-8000-000000000004',
		'A year of video calls and I still miss the boring parts — the drive, the silence, the couch.',
		'Daniel',
		'{"id":"transatlanticism","title":"Transatlanticism","artist":"Death Cab for Cutie","art":["#2f4256","#101820"]}'::jsonb,
		'public', 'published', now() - interval '19 days'
	),

	-- 2. lover who has died
	(
		'seed-gone-videotape',
		'00000000-0000-4000-8000-000000000006',
		'They said grief gets quieter. It doesn''t. It waits until I''m driving alone.',
		'Sarah Whitfield',
		'{"id":"videotape","title":"Videotape","artist":"Radiohead","art":["#3c4148","#141618"]}'::jsonb,
		'public', 'published', now() - interval '18 days'
	),
	(
		'seed-gone-kenangan-terindah',
		'00000000-0000-4000-8000-000000000002',
		'Aku masih setel lagu yang kamu suka. Kadang lupa kamu sudah tidak ikut bernyanyi.',
		'Bagas',
		'{"id":"kenangan-terindah","title":"Kenangan Terindah","artist":"Samsons","art":["#4a5a63","#1b2226"]}'::jsonb,
		'public', 'published', now() - interval '17 days'
	),
	(
		'seed-gone-lemon',
		'00000000-0000-4000-8000-000000000008',
		'君の名前をまだ変換候補から消せない。電話帳には残ってるのに、もう誰も出ない。',
		'悠斗',
		'{"id":"lemon","title":"Lemon","artist":"米津玄師","art":["#6d6a3e","#26240f"]}'::jsonb,
		'public', 'published', now() - interval '16 days'
	),
	(
		'seed-gone-ne-me-quitte-pas',
		'00000000-0000-4000-8000-000000000001',
		'Je t''écris encore, même si la boîte aux lettres n''existe que dans ma tête.',
		'Léa',
		'{"id":"ne-me-quitte-pas","title":"Ne me quitte pas","artist":"Jacques Brel","art":["#54484a","#1d1819"]}'::jsonb,
		'public', 'published', now() - interval '15 days'
	),
	(
		'seed-gone-ah-bu-sarkilarin',
		'00000000-0000-4000-8000-000000000005',
		'Ceketini hâlâ askıda tutuyorum. Havalanması için değil, dönme ihtimaline inanmak için.',
		'Emre',
		'{"id":"ah-bu-sarkilarin","title":"Ah Bu Şarkıların Gözü Kör Olsun","artist":"Zeki Müren","art":["#4d4358","#1c1724"]}'::jsonb,
		'public', 'published', now() - interval '14 days'
	),
	(
		'seed-gone-fourth-of-july',
		'00000000-0000-4000-8000-000000000003',
		'Your number is still saved under a name only I use. I called it once to hear it ring.',
		'Owen',
		'{"id":"fourth-of-july","title":"Fourth of July","artist":"Sufjan Stevens","art":["#556066","#1e2325"]}'::jsonb,
		'public', 'published', now() - interval '13 days'
	),

	-- 3. cannot move on from an ex
	(
		'seed-ex-all-i-want',
		'00000000-0000-4000-8000-000000000004',
		'I''m not asking you back. I just want one evening where your name doesn''t ruin a song.',
		'Clara',
		'{"id":"all-i-want","title":"All I Want","artist":"Kodaline","art":["#4f5b6b","#1c2228"]}'::jsonb,
		'public', 'published', now() - interval '12 days'
	),
	(
		'seed-ex-pupus',
		'00000000-0000-4000-8000-000000000007',
		'Aku sudah bisa senyum lihat fotomu. Cuma belum bisa berhenti nyari wajahmu di keramaian.',
		'Sinta',
		'{"id":"pupus","title":"Pupus","artist":"Dewa 19","art":["#5d4a4a","#241a1a"]}'::jsonb,
		'public', 'published', now() - interval '11 days'
	),
	(
		'seed-ex-pretender',
		'00000000-0000-4000-8000-000000000002',
		'「もう平気」って言うの、今年で何回目だろう。君がいない生活にも、まだ慣れてない。',
		'葵',
		'{"id":"pretender","title":"Pretender","artist":"Official髭男dism","art":["#3f5a5e","#172224"]}'::jsonb,
		'public', 'published', now() - interval '10 days'
	),
	(
		'seed-ex-derniere-danse',
		'00000000-0000-4000-8000-000000000008',
		'Je suis passé devant ton immeuble. Je n''ai pas levé les yeux, mais je me suis arrêté dix secondes.',
		'Théo',
		'{"id":"derniere-danse","title":"Dernière danse","artist":"Indila","art":["#584a5f","#211a24"]}'::jsonb,
		'public', 'published', now() - interval '9 days'
	),
	(
		'seed-ex-unutamadim',
		'00000000-0000-4000-8000-000000000006',
		'Herkes "geçti" diyor. Geçmedi. Sadece daha az ses çıkarıyor artık.',
		'Zeynep',
		'{"id":"unutamadim","title":"Unutamadım","artist":"Zeki Müren","art":["#4b4f5e","#1a1c23"]}'::jsonb,
		'public', 'published', now() - interval '8 days'
	),
	(
		'seed-ex-skinny-love',
		'00000000-0000-4000-8000-000000000001',
		'I typed your name again tonight. Nothing after it. Almost is all I can afford.',
		'Rachel',
		'{"id":"skinny-love","title":"Skinny Love","artist":"Bon Iver","art":["#56615c","#1e2320"]}'::jsonb,
		'public', 'published', now() - interval '7 days'
	),

	-- 4. childhood friend on the island across the water
	(
		'seed-island-ribs',
		'00000000-0000-4000-8000-000000000005',
		'The island looks smaller from the pier than it did when we were ten. I still wave at it.',
		'Tomas',
		'{"id":"ribs","title":"Ribs","artist":"Lorde","art":["#46586b","#18202a"]}'::jsonb,
		'public', 'published', now() - interval '6 days'
	),
	(
		'seed-island-rumah',
		'00000000-0000-4000-8000-000000000003',
		'Dulu kita bilang laut itu cuma jalan pulang. Sekarang aku ngerti kenapa orang tua kita melarang.',
		'Dimas',
		'{"id":"rumah","title":"Rumah","artist":"Hindia","art":["#4a5b50","#1a221d"]}'::jsonb,
		'public', 'published', now() - interval '5 days'
	),
	(
		'seed-island-shonen-jidai',
		'00000000-0000-4000-8000-000000000007',
		'フェリーの時間、まだ覚えてる？ あの頃は別れが一日で終わると思ってた。',
		'Ren',
		'{"id":"shonen-jidai","title":"少年時代","artist":"井上陽水","art":["#5c6152","#22251d"]}'::jsonb,
		'public', 'published', now() - interval '4 days'
	),
	(
		'seed-island-le-vent-nous-portera',
		'00000000-0000-4000-8000-000000000004',
		'On traversait le détroit à la nage pour rien. Maintenant je prends le bateau et je trouve ça loin.',
		'Manon',
		'{"id":"le-vent-nous-portera","title":"Le vent nous portera","artist":"Noir Désir","art":["#4b5a63","#1a2024"]}'::jsonb,
		'public', 'published', now() - interval '3 days'
	),
	(
		'seed-island-bir-cocuk-sevdim',
		'00000000-0000-4000-8000-000000000006',
		'O zamanlar deniz bize küçük gelirdi. Şimdi aramızda bir vapur var, ama geçemiyorum.',
		'Kerem',
		'{"id":"bir-cocuk-sevdim","title":"Bir Çocuk Sevdim","artist":"Sezen Aksu","art":["#5a4c56","#211b1f"]}'::jsonb,
		'public', 'published', now() - interval '2 days'
	),
	(
		'seed-island-holocene',
		'00000000-0000-4000-8000-000000000008',
		'You left for the island in June. I still look for your bike outside the shop.',
		'Priya',
		'{"id":"holocene","title":"Holocene","artist":"Bon Iver","art":["#5d6b8a","#2b3244"]}'::jsonb,
		'public', 'published', now() - interval '1 day'
	)
ON CONFLICT (slug) DO NOTHING;

COMMIT;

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
		'{"id":"rivers-and-roads","title":"Rivers and Roads","artist":"The Head and the Heart","art":["#3a5a78","#16222e"],"youtubeId":"AclhwQKlgfw"}'::jsonb,
		'public', 'published', now() - interval '24 days'
	),
	(
		'seed-far-monokrom',
		'00000000-0000-4000-8000-000000000003',
		'Aku sudah hafal jam bangunmu. Yang belum hafal itu cara berhenti menghitung hari sampai kita ketemu.',
		'Rani',
		'{"id":"monokrom","title":"Monokrom","artist":"Tulus","art":["#4c4540","#1c1917"],"youtubeId":"QqJ-Vp8mvbk"}'::jsonb,
		'public', 'published', now() - interval '23 days'
	),
	(
		'seed-far-wherever-you-are',
		'00000000-0000-4000-8000-000000000005',
		'君の朝が来るころ、こっちは夜。おやすみを言うタイミング、まだ下手なままだよ。',
		'美咲',
		'{"id":"wherever-you-are","title":"Wherever you are","artist":"ONE OK ROCK","art":["#3e5f6d","#16242a"],"youtubeId":"qs4Q4cQxyU4"}'::jsonb,
		'public', 'published', now() - interval '22 days'
	),
	(
		'seed-far-je-te-laisserai-des-mots',
		'00000000-0000-4000-8000-000000000002',
		'On a le même ciel, jamais au même moment. Je crois que c''est ça qui m''épuise.',
		'Camille',
		'{"id":"je-te-laisserai-des-mots","title":"Je te laisserai des mots","artist":"Patrick Watson","art":["#5b6474","#20242c"],"youtubeId":"XZfyyk0_Yqs"}'::jsonb,
		'public', 'published', now() - interval '21 days'
	),
	(
		'seed-far-kuzu-kuzu',
		'00000000-0000-4000-8000-000000000007',
		'Senin sabahın benim gecem. Aynı günü iki ayrı saatte yaşıyoruz ve hâlâ alışamadım.',
		'Elif',
		'{"id":"kuzu-kuzu","title":"Kuzu Kuzu","artist":"Tarkan","art":["#5a3f52","#231820"],"youtubeId":"NAHRpEqgcL4"}'::jsonb,
		'public', 'published', now() - interval '20 days'
	),
	(
		'seed-far-transatlanticism',
		'00000000-0000-4000-8000-000000000004',
		'A year of video calls and I still miss the boring parts — the drive, the silence, the couch.',
		'Daniel',
		'{"id":"transatlanticism","title":"Transatlanticism","artist":"Death Cab for Cutie","art":["#2f4256","#101820"],"youtubeId":"O07WK7-ZkHs"}'::jsonb,
		'public', 'published', now() - interval '19 days'
	),

	-- 2. lover who has died
	(
		'seed-gone-videotape',
		'00000000-0000-4000-8000-000000000006',
		'They said grief gets quieter. It doesn''t. It waits until I''m driving alone.',
		'Sarah Whitfield',
		'{"id":"videotape","title":"Videotape","artist":"Radiohead","art":["#3c4148","#141618"],"youtubeId":"WF83_PR2EsA"}'::jsonb,
		'public', 'published', now() - interval '18 days'
	),
	(
		'seed-gone-kenangan-terindah',
		'00000000-0000-4000-8000-000000000002',
		'Aku masih setel lagu yang kamu suka. Kadang lupa kamu sudah tidak ikut bernyanyi.',
		'Bagas',
		'{"id":"kenangan-terindah","title":"Kenangan Terindah","artist":"Samsons","art":["#4a5a63","#1b2226"],"youtubeId":"-yG8j2MGOyY"}'::jsonb,
		'public', 'published', now() - interval '17 days'
	),
	(
		'seed-gone-lemon',
		'00000000-0000-4000-8000-000000000008',
		'君の名前をまだ変換候補から消せない。電話帳には残ってるのに、もう誰も出ない。',
		'悠斗',
		'{"id":"lemon","title":"Lemon","artist":"米津玄師","art":["#6d6a3e","#26240f"],"youtubeId":"SX_ViT4Ra7k"}'::jsonb,
		'public', 'published', now() - interval '16 days'
	),
	(
		'seed-gone-ne-me-quitte-pas',
		'00000000-0000-4000-8000-000000000001',
		'Je t''écris encore, même si la boîte aux lettres n''existe que dans ma tête.',
		'Léa',
		'{"id":"ne-me-quitte-pas","title":"Ne me quitte pas","artist":"Jacques Brel","art":["#54484a","#1d1819"],"youtubeId":"oR_SZR_tmxM"}'::jsonb,
		'public', 'published', now() - interval '15 days'
	),
	(
		'seed-gone-ah-bu-sarkilarin',
		'00000000-0000-4000-8000-000000000005',
		'Ceketini hâlâ askıda tutuyorum. Havalanması için değil, dönme ihtimaline inanmak için.',
		'Emre',
		'{"id":"ah-bu-sarkilarin","title":"Ah Bu Şarkıların Gözü Kör Olsun","artist":"Zeki Müren","art":["#4d4358","#1c1724"],"youtubeId":"bEk2Rkzv638"}'::jsonb,
		'public', 'published', now() - interval '14 days'
	),
	(
		'seed-gone-fourth-of-july',
		'00000000-0000-4000-8000-000000000003',
		'Your number is still saved under a name only I use. I called it once to hear it ring.',
		'Owen',
		'{"id":"fourth-of-july","title":"Fourth of July","artist":"Sufjan Stevens","art":["#556066","#1e2325"],"youtubeId":"JTeKpWp8Psw"}'::jsonb,
		'public', 'published', now() - interval '13 days'
	),

	-- 3. cannot move on from an ex
	(
		'seed-ex-all-i-want',
		'00000000-0000-4000-8000-000000000004',
		'I''m not asking you back. I just want one evening where your name doesn''t ruin a song.',
		'Clara',
		'{"id":"all-i-want","title":"All I Want","artist":"Kodaline","art":["#4f5b6b","#1c2228"],"youtubeId":"jGUASAxXwg4"}'::jsonb,
		'public', 'published', now() - interval '12 days'
	),
	(
		'seed-ex-pupus',
		'00000000-0000-4000-8000-000000000007',
		'Aku sudah bisa senyum lihat fotomu. Cuma belum bisa berhenti nyari wajahmu di keramaian.',
		'Sinta',
		'{"id":"pupus","title":"Pupus","artist":"Dewa 19","art":["#5d4a4a","#241a1a"],"youtubeId":"VQ-qjEV1m6M"}'::jsonb,
		'public', 'published', now() - interval '11 days'
	),
	(
		'seed-ex-pretender',
		'00000000-0000-4000-8000-000000000002',
		'「もう平気」って言うの、今年で何回目だろう。君がいない生活にも、まだ慣れてない。',
		'葵',
		'{"id":"pretender","title":"Pretender","artist":"Official髭男dism","art":["#3f5a5e","#172224"],"youtubeId":"TQ8WlA2GXbk"}'::jsonb,
		'public', 'published', now() - interval '10 days'
	),
	(
		'seed-ex-derniere-danse',
		'00000000-0000-4000-8000-000000000008',
		'Je suis passé devant ton immeuble. Je n''ai pas levé les yeux, mais je me suis arrêté dix secondes.',
		'Théo',
		'{"id":"derniere-danse","youtubeId":"K5KAc5CoCuk","title":"Dernière danse","artist":"Indila","art":["#584a5f","#211a24"]}'::jsonb,
		'public', 'published', now() - interval '9 days'
	),
	(
		'seed-ex-unutamadim',
		'00000000-0000-4000-8000-000000000006',
		'Herkes "geçti" diyor. Geçmedi. Sadece daha az ses çıkarıyor artık.',
		'Zeynep',
		'{"id":"unutamadim","title":"Unutamadım","artist":"Zeki Müren","art":["#4b4f5e","#1a1c23"],"youtubeId":"Mb3jd7eQqDY"}'::jsonb,
		'public', 'published', now() - interval '8 days'
	),
	(
		'seed-ex-skinny-love',
		'00000000-0000-4000-8000-000000000001',
		'I typed your name again tonight. Nothing after it. Almost is all I can afford.',
		'Rachel',
		'{"id":"skinny-love","title":"Skinny Love","artist":"Bon Iver","art":["#56615c","#1e2320"],"youtubeId":"95FyXUHv8hk"}'::jsonb,
		'public', 'published', now() - interval '7 days'
	),

	-- 4. childhood friend on the island across the water
	(
		'seed-island-ribs',
		'00000000-0000-4000-8000-000000000005',
		'The island looks smaller from the pier than it did when we were ten. I still wave at it.',
		'Tomas',
		'{"id":"ribs","title":"Ribs","artist":"Lorde","art":["#46586b","#18202a"],"youtubeId":"b7pE8AG1jjE"}'::jsonb,
		'public', 'published', now() - interval '6 days'
	),
	(
		'seed-island-rumah',
		'00000000-0000-4000-8000-000000000003',
		'Dulu kita bilang laut itu cuma jalan pulang. Sekarang aku ngerti kenapa orang tua kita melarang.',
		'Dimas',
		'{"id":"rumah","title":"Rumah","artist":"Hindia","art":["#4a5b50","#1a221d"],"youtubeId":"pjhOjHDX0A8"}'::jsonb,
		'public', 'published', now() - interval '5 days'
	),
	(
		'seed-island-shonen-jidai',
		'00000000-0000-4000-8000-000000000007',
		'フェリーの時間、まだ覚えてる？ あの頃は別れが一日で終わると思ってた。',
		'Ren',
		'{"id":"shonen-jidai","title":"少年時代","artist":"井上陽水","art":["#5c6152","#22251d"],"youtubeId":"dNS4rE2dKJA"}'::jsonb,
		'public', 'published', now() - interval '4 days'
	),
	(
		'seed-island-le-vent-nous-portera',
		'00000000-0000-4000-8000-000000000004',
		'On traversait le détroit à la nage pour rien. Maintenant je prends le bateau et je trouve ça loin.',
		'Manon',
		'{"id":"le-vent-nous-portera","youtubeId":"NrgcRvBJYBE","title":"Le vent nous portera","artist":"Noir Désir","art":["#4b5a63","#1a2024"]}'::jsonb,
		'public', 'published', now() - interval '3 days'
	),
	(
		'seed-island-bir-cocuk-sevdim',
		'00000000-0000-4000-8000-000000000006',
		'O zamanlar deniz bize küçük gelirdi. Şimdi aramızda bir vapur var, ama geçemiyorum.',
		'Kerem',
		'{"id":"bir-cocuk-sevdim","title":"Bir Çocuk Sevdim","artist":"Sezen Aksu","art":["#5a4c56","#211b1f"],"youtubeId":"eoOZj7CYmL0"}'::jsonb,
		'public', 'published', now() - interval '2 days'
	),
	(
		'seed-island-holocene',
		'00000000-0000-4000-8000-000000000008',
		'You left for the island in June. I still look for your bike outside the shop.',
		'Priya',
		'{"id":"holocene","title":"Holocene","artist":"Bon Iver","art":["#5d6b8a","#2b3244"],"youtubeId":"TWcyIpul8OE"}'::jsonb,
		'public', 'published', now() - interval '1 day'
	)
ON CONFLICT (slug) DO UPDATE SET song = EXCLUDED.song;

-- Batch 2: another 24 submissions, same four themes, new actors and names.

INSERT INTO actors (id, token_hash, status, created_at, last_seen_at)
VALUES
	('00000000-0000-4000-8000-000000000009', 'seed:actor-09', 'active', now() - interval '150 days', now() - interval '6 hours'),
	('00000000-0000-4000-8000-000000000010', 'seed:actor-10', 'active', now() - interval '138 days', now() - interval '2 days'),
	('00000000-0000-4000-8000-000000000011', 'seed:actor-11', 'active', now() - interval '126 days', now() - interval '4 days'),
	('00000000-0000-4000-8000-000000000012', 'seed:actor-12', 'active', now() - interval '117 days', now() - interval '1 day'),
	('00000000-0000-4000-8000-000000000013', 'seed:actor-13', 'active', now() - interval '108 days', now() - interval '8 hours'),
	('00000000-0000-4000-8000-000000000014', 'seed:actor-14', 'active', now() - interval '99 days', now() - interval '3 days'),
	('00000000-0000-4000-8000-000000000015', 'seed:actor-15', 'active', now() - interval '85 days', now() - interval '5 days'),
	('00000000-0000-4000-8000-000000000016', 'seed:actor-16', 'active', now() - interval '71 days', now() - interval '12 hours')
ON CONFLICT DO NOTHING;

INSERT INTO submissions (slug, actor_id, message, recipient, song, visibility, status, created_at)
VALUES
	-- 1. far away, across the world
	(
		'seed2-far-500-miles',
		'00000000-0000-4000-8000-000000000009',
		'Your morning starts while I''m still awake. We''ve turned missing each other into a schedule.',
		'Lucy',
		'{"id":"im-gonna-be-500-miles","title":"I''m Gonna Be (500 Miles)","artist":"The Proclaimers","art":["#3f5a6c","#17232b"],"youtubeId":"tbNlMtqrYS0"}'::jsonb,
		'public', 'published', now() - interval '48 days'
	),
	(
		'seed2-far-rindu-agnes',
		'00000000-0000-4000-8000-000000000011',
		'Aku hafal lagu yang kamu putar di telepon terakhir. Sekarang aku dengar sendiri, sambil nunggu jam beda negara.',
		'Putri',
		'{"id":"rindu-agnes","title":"Rindu","artist":"Agnes Monica","art":["#5c4a52","#241a1f"],"youtubeId":"K6HRXGFB8iA"}'::jsonb,
		'public', 'published', now() - interval '47 days'
	),
	(
		'seed2-far-distance-utada',
		'00000000-0000-4000-8000-000000000013',
		'会えない日を数えるの、もうやめた。代わりに、次に会う日までのカレンダーを作ったよ。',
		'陽菜',
		'{"id":"distance-utada","title":"Distance","artist":"宇多田ヒカル","art":["#465a6e","#19222a"],"youtubeId":"8dW312qgYzI"}'::jsonb,
		'public', 'published', now() - interval '46 days'
	),
	(
		'seed2-far-la-vie-en-rose',
		'00000000-0000-4000-8000-000000000010',
		'On s''appelle en marchant, chacun dans sa ville. Parfois je m''arrête juste pour écouter ta rue.',
		'Élodie',
		'{"id":"la-vie-en-rose","title":"La vie en rose","artist":"Édith Piaf","art":["#5d4c58","#241c22"],"youtubeId":"qr33XO5lWAI"}'::jsonb,
		'public', 'published', now() - interval '45 days'
	),
	(
		'seed2-far-gulumse',
		'00000000-0000-4000-8000-000000000015',
		'Saat farkını ezberledim. Asıl ezberleyemediğim, sensiz geçen akşamlar.',
		'Selin',
		'{"id":"gulumse","title":"Gülümse","artist":"Sezen Aksu","art":["#584f63","#211c24"],"youtubeId":"qgfLk8Uksxo"}'::jsonb,
		'public', 'published', now() - interval '44 days'
	),
	(
		'seed2-far-come-home',
		'00000000-0000-4000-8000-000000000012',
		'I keep your hoodie on the chair. Not to wear it — just so the room doesn''t feel empty.',
		'Noah',
		'{"id":"come-home","title":"Come Home","artist":"OneRepublic","art":["#3b4c5b","#151c22"],"youtubeId":"ZCy19UUeqIE"}'::jsonb,
		'public', 'published', now() - interval '43 days'
	),

	-- 2. lover who has died
	(
		'seed2-gone-wish-you-were-here',
		'00000000-0000-4000-8000-000000000014',
		'I wore your ring today. Not because I forgot, but because I wanted to feel married for one more hour.',
		'Grace',
		'{"id":"wish-you-were-here","title":"Wish You Were Here","artist":"Pink Floyd","art":["#4a4a4c","#171717"],"youtubeId":"K6qj09OHvjw"}'::jsonb,
		'public', 'published', now() - interval '42 days'
	),
	(
		'seed2-gone-sakura-fariz',
		'00000000-0000-4000-8000-000000000010',
		'Aku masih dengar voice note lamamu. Suaramu belum berubah, walaupun dunia sudah.',
		'Fajar',
		'{"id":"sakura-fariz","title":"Sakura","artist":"Fariz RM","art":["#5e5450","#241e1c"],"youtubeId":"DA1-m72qu3E"}'::jsonb,
		'public', 'published', now() - interval '41 days'
	),
	(
		'seed2-gone-ito',
		'00000000-0000-4000-8000-000000000016',
		'君が残した傘、まだ玄関にある。返す相手がいないって、こういうことなんだね。',
		'奏',
		'{"id":"ito-miyuki","title":"糸","artist":"中島みゆき","art":["#4c5460","#1b1e23"],"youtubeId":"jOegTv3a2h4"}'::jsonb,
		'public', 'published', now() - interval '40 days'
	),
	(
		'seed2-gone-mon-vieux',
		'00000000-0000-4000-8000-000000000009',
		'Je parle encore de toi au passé, et ça me fait mal à chaque fois que je l''entends.',
		'Julien',
		'{"id":"mon-vieux","title":"Mon vieux","artist":"Daniel Guichard","art":["#544c48","#201b19"],"youtubeId":"x8l43czQAy4"}'::jsonb,
		'public', 'published', now() - interval '39 days'
	),
	(
		'seed2-gone-bir-ihtimal',
		'00000000-0000-4000-8000-000000000011',
		'Seni anlatırken hâlâ geniş zaman kullanıyorum. Dilim alışamadı, kalbim hiç alışamadı.',
		'Hakan',
		'{"id":"bir-ihtimal-daha-var","title":"Bir İhtimal Daha Var","artist":"Zeki Müren","art":["#4e4758","#1c1922"],"youtubeId":"YQ7N1DpneVs"}'::jsonb,
		'public', 'published', now() - interval '38 days'
	),
	(
		'seed2-gone-i-will-follow-you',
		'00000000-0000-4000-8000-000000000013',
		'The last thing you texted was ''drive safe.'' I still check my mirrors twice.',
		'Ethan',
		'{"id":"i-will-follow-you","title":"I Will Follow You into the Dark","artist":"Death Cab for Cutie","art":["#3f454d","#16181b"],"youtubeId":"3iV_1ESMHaI"}'::jsonb,
		'public', 'published', now() - interval '37 days'
	),

	-- 3. cannot move on from an ex
	(
		'seed2-ex-mr-brightside',
		'00000000-0000-4000-8000-000000000015',
		'I saw you at the station and pretended to read. I read the same line for ten minutes.',
		'Zoe',
		'{"id":"mr-brightside","title":"Mr. Brightside","artist":"The Killers","art":["#4c4a5c","#1b1a24"],"youtubeId":"m2zUrruKjDQ"}'::jsonb,
		'public', 'published', now() - interval '36 days'
	),
	(
		'seed2-ex-cinta-dalam-hati',
		'00000000-0000-4000-8000-000000000012',
		'Aku sudah hapus chat kita. Tapi masih ingat jam berapa kamu biasanya bilang pulang.',
		'Anisa',
		'{"id":"cinta-dalam-hati","youtubeId":"NxITTclx7Go","title":"Cinta Dalam Hati","artist":"Ungu","art":["#5a4d4a","#221b1a"]}'::jsonb,
		'public', 'published', now() - interval '35 days'
	),
	(
		'seed2-ex-betsu-no-hito',
		'00000000-0000-4000-8000-000000000009',
		'君の新しい写真、見ないようにしてる。でも通知が来るたび、指が先に動く。',
		'凛',
		'{"id":"betsu-no-hito","title":"別の人の彼女になったよ","artist":"wacci","art":["#3f5a58","#172220"],"youtubeId":"kbEu2YeAyrA"}'::jsonb,
		'public', 'published', now() - interval '34 days'
	),
	(
		'seed2-ex-je-m-en-vais',
		'00000000-0000-4000-8000-000000000016',
		'Je t''ai croisée au marché. J''ai acheté des fleurs que je n''avais pas prévues. Personne ne les a reçues.',
		'Mathis',
		'{"id":"je-m-en-vais","title":"Je m''en vais","artist":"Vianney","art":["#4f535c","#1c1e23"],"youtubeId":"eLYyCFuPCX8"}'::jsonb,
		'public', 'published', now() - interval '33 days'
	),
	(
		'seed2-ex-her-seyi-yak',
		'00000000-0000-4000-8000-000000000014',
		'Seni unutmak için yeni bir şehir seçtim. Ama her sokak, senin adını taşıyan bir tabela gibi.',
		'Deniz',
		'{"id":"her-seyi-yak","title":"Her Şeyi Yak","artist":"Duman","art":["#5a3f43","#231819"],"youtubeId":"mGr_5vbL80Y"}'::jsonb,
		'public', 'published', now() - interval '32 days'
	),
	(
		'seed2-ex-somebody',
		'00000000-0000-4000-8000-000000000010',
		'We used to split everything. Now I don''t know how to order for one.',
		'Marcus',
		'{"id":"somebody-that-i-used-to-know","title":"Somebody That I Used to Know","artist":"Gotye","art":["#48505c","#191e23"],"youtubeId":"8UVNT4wvIGY"}'::jsonb,
		'public', 'published', now() - interval '31 days'
	),

	-- 4. childhood friend on the island across the water
	(
		'seed2-island-castle-on-the-hill',
		'00000000-0000-4000-8000-000000000011',
		'You moved to the island when we were twelve. I still write your name in the sand on my side.',
		'Aisha',
		'{"id":"castle-on-the-hill","title":"Castle on the Hill","artist":"Ed Sheeran","art":["#4a5c68","#1a2126"],"youtubeId":"K0ibBPhiaG0"}'::jsonb,
		'public', 'published', now() - interval '30 days'
	),
	(
		'seed2-island-kita',
		'00000000-0000-4000-8000-000000000013',
		'Kita dulu janji naik kapal bareng. Aku sudah beli tiketnya, tapi belum berani bilang kalau aku takut air.',
		'Raka',
		'{"id":"kita-sheila","title":"Kita","artist":"Sheila on 7","art":["#4c5c50","#1a211c"],"youtubeId":"oOXba6xE41Q"}'::jsonb,
		'public', 'published', now() - interval '29 days'
	),
	(
		'seed2-island-natsu-no-owari',
		'00000000-0000-4000-8000-000000000015',
		'島に渡ってから、君の手紙は三通だけ。どれも「元気だよ」で終わってる。',
		'海斗',
		'{"id":"natsu-no-owari","title":"夏の終わり","artist":"森山直太朗","art":["#5e6152","#23251d"],"youtubeId":"SH_3qm2fPkY"}'::jsonb,
		'public', 'published', now() - interval '28 days'
	),
	(
		'seed2-island-l-amitie',
		'00000000-0000-4000-8000-000000000012',
		'On se promettait de traverser le détroit à la rame. Aujourd''hui, une heure de bateau me paraît un océan.',
		'Inès',
		'{"id":"l-amitie","title":"L''amitié","artist":"Françoise Hardy","art":["#4b5a60","#1a2023"],"youtubeId":"mBQmFhQJWOE"}'::jsonb,
		'public', 'published', now() - interval '27 days'
	),
	(
		'seed2-island-cayelinden',
		'00000000-0000-4000-8000-000000000014',
		'Çayelinden öteye giden bir yolda seni bıraktım. Adaya vardığında haber ver, diyemedim.',
		'Berk',
		'{"id":"cayelinden-oteye","title":"Çayelinden Öteye","artist":"Ruhi Su","art":["#56514a","#1f1d1a"],"youtubeId":"FnfEeXB3m98"}'::jsonb,
		'public', 'published', now() - interval '26 days'
	),
	(
		'seed2-island-old-friends',
		'00000000-0000-4000-8000-000000000016',
		'The shop still has your bike. I oil the chain sometimes, in case you come back for it.',
		'Leo',
		'{"id":"old-friends","title":"Old Friends","artist":"Simon & Garfunkel","art":["#50564c","#1d201c"],"youtubeId":"6YpK-qrGQrg"}'::jsonb,
		'public', 'published', now() - interval '25 days'
	)
ON CONFLICT (slug) DO UPDATE SET song = EXCLUDED.song;

COMMIT;

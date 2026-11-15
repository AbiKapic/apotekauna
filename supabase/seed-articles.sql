-- Add five sample articles without replacing existing content. Safe to rerun.
-- Run in the Supabase SQL Editor for the live catalog.
begin;
with samples as (select value as article from jsonb_array_elements($articles$[
  {
    "id": "svakodnevna-rutina",
    "title": "Mala rutina, više vremena za sebe.",
    "tag": "Svakodnevna njega",
    "summary": "Jednostavan pristup organizaciji proizvoda koje koristite svakog dana.",
    "image": "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1200&q=85",
    "content": "Svakodnevna njega može biti prilika da usporite i odvojite nekoliko minuta za sebe. Za početak, pregledajte proizvode koje već imate i razmislite koji se uklapaju u vaše potrebe i navike.\n\nDržite proizvode koje redovno koristite na preglednom mjestu i pratite upute na ambalaži. Prije kupovine novog proizvoda pročitajte njegovu namjenu, način upotrebe i upozorenja.\n\nAko niste sigurni koji proizvod odabrati, pripremite pitanja za farmaceuta. Ovaj članak je primjer sadržaja za zdravstveni kutak i može se urediti kroz administraciju."
  },
  {
    "id": "citanje-deklaracije",
    "title": "Šta možete saznati s deklaracije proizvoda?",
    "tag": "Vodič za kupovinu",
    "summary": "Naziv, sastav, pakovanje i upute — detalji koje vrijedi pročitati prije odabira.",
    "image": "https://images.unsplash.com/photo-1471864190281-a93c3070b6de?auto=format&fit=crop&w=1200&q=85",
    "content": "Pri odabiru proizvoda odvojite trenutak za informacije na pakovanju. Slični nazivi ne znače nužno isti sastav, količinu ili namjenu.\n\nProvjerite kome je proizvod namijenjen, veličinu pakovanja, navedene sastojke i način upotrebe. Obratite pažnju i na upozorenja, rok upotrebe i uslove čuvanja koje je naveo proizvođač.\n\nAko vam neki izraz nije jasan, zabilježite ga i pitajte farmaceuta prije kupovine. Ovaj tekst služi kao primjer članka koji možete prilagoditi svojoj ponudi."
  },
  {
    "id": "organizacija-kucne-apoteke",
    "title": "Pregledna kućna apoteka u nekoliko koraka.",
    "tag": "Organizacija doma",
    "summary": "Napravite pregled onoga što već imate i lakše pronađite informacije na pakovanju.",
    "image": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85",
    "content": "Uredna evidencija proizvoda u domu olakšava pregled pakovanja i njihovih rokova upotrebe. Napravite spisak naziva i zabilježite gdje se svaki proizvod nalazi.\n\nSačuvajte originalnu ambalažu i priložene upute. Za mjesto i uslove čuvanja uvijek slijedite oznake konkretnog proizvoda.\n\nAko pronađete proizvod kojem je istekao rok ili ne možete pročitati naziv, pitajte lokalnu apoteku kako postupiti s njim. Primjer članka možete dopuniti svojim lokalnim informacijama kroz administraciju."
  },
  {
    "id": "priprema-za-putovanje",
    "title": "Priprema za put počinje dobrom listom.",
    "tag": "Putovanja",
    "summary": "Kako unaprijed organizovati pitanja, pakovanja i informacije za putovanje.",
    "image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=85",
    "content": "Prije pakovanja napravite listu proizvoda koje inače koristite. Provjerite imate li dovoljno vremena za nabavku i jesu li upute i oznake na pakovanjima čitljive.\n\nPravila prenošenja proizvoda razlikuju se između odredišta i prijevoznika. Provjerite važeće službene informacije za svoje putovanje prije polaska.\n\nAko imate pitanja o čuvanju određenog proizvoda tokom puta, pokažite pakovanje farmaceutu. Ovaj članak je početni primjer sadržaja i može se prilagoditi sezoni i potrebama posjetilaca."
  },
  {
    "id": "pitanja-za-farmaceuta",
    "title": "Pripremite pitanja za razgovor s farmaceutom.",
    "tag": "Savjet farmaceuta",
    "summary": "Kratka bilješka može pomoći da tokom razgovora ne zaboravite ono što vas zanima.",
    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=85",
    "content": "Prije posjete apoteci zapišite šta želite saznati. To može biti pitanje o pakovanju, sastavu, uputama ili razlici između proizvoda koje razmatrate.\n\nPonesite naziv ili fotografiju pakovanja proizvoda o kojem pitate. Ako razgovarate o svojoj terapiji ili dodacima prehrani, pripremite tačan spisak onoga što koristite kako bi farmaceut imao potrebne informacije.\n\nNa kraju razgovora provjerite jeste li razumjeli odgovor i slobodno tražite pojašnjenje. Ovaj primjer članka možete uređivati, proširiti ili ukloniti iz administracije."
  }
]$articles$::jsonb)),
addition as (select coalesce(jsonb_agg(article), '[]'::jsonb) as articles from samples where not exists (
  select 1 from public.store_catalog c, jsonb_array_elements(coalesce(c.content->'advice', '[]'::jsonb)) existing
  where c.id = 1 and existing->>'id' = article->>'id'
))
update public.store_catalog c set content = jsonb_set(c.content, '{advice}', coalesce(c.content->'advice', '[]'::jsonb) || addition.articles),
  version = c.version + 1, updated_at = now()
from addition where c.id = 1 and jsonb_array_length(addition.articles) > 0;
commit;

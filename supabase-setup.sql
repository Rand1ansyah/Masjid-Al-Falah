create table if not exists public.site_settings (
  id text primary key check (id = 'masjid-al-falah'),
  config jsonb not null default '{}'::jsonb
    check (jsonb_typeof(config) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

revoke all on table public.site_settings from public, anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant all on table public.site_settings to service_role;

drop policy if exists "Public can read Masjid Al-Falah settings"
  on public.site_settings;
create policy "Public can read Masjid Al-Falah settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (id = 'masjid-al-falah');

insert into public.site_settings (id, config)
values (
  'masjid-al-falah',
  $site_config$
  {
    "hero": {
      "tagline": "A SANCTUARY OF FAITH & COMMUNITY",
      "title": "Masjid Al-Falah GDC",
      "subtitle": "Makmur Masjidnya, Sejahtera Jama'ahnya.",
      "description": "Selamat datang di Masjid Al-Falah Grand Depok City, Rumah ibadah yang hangat, pusat pembinaan umat, dan tempat bertumbuhnya kebersamaan warga sekitar. Merajut ukhuwah, menebar keberkahan.",
      "ctaText": "Eksplorasi Layanan",
      "ctaHref": "#layanan",
      "images": [
        "Alfalah3.jpg",
        "Alfalah4.jpeg",
        "Alfalah5.jpeg",
        "Alfalah6.jpeg"
      ]
    },
    "highlights": [
      { "value": "5 Waktu", "label": "JADWAL SHOLAT" },
      { "value": "ZISWAF", "label": "ZAKAT, INFAK, SEDEKAH & WAKAF" },
      { "value": "Kajian", "label": "ILMU & KEISLAMAN" },
      { "value": "Struktur DKM", "label": "PENGURUS MASJID AL-FALAH" }
    ],
    "boardMembers": [],
    "videos": [
      "https://www.youtube.com/live/mdC5nKxhJ3U?si=OCCVPlCzJ5XkAbkc",
      "https://www.youtube.com/live/XbvOr_KGABc?si=O1YCOeqdGo1zGx2d",
      "https://www.youtube.com/live/uE4X_FOAH_8?si=vRIATfVuEinw4QWn",
      "https://www.youtube.com/live/Ys0v8jdbfeY?si=-9fKEDxGS3vQ4939"
    ],
    "navigation": [
      { "label": "Ramadhan", "href": "#" },
      { "label": "Berita", "href": "#" },
      { "label": "Keislaman", "href": "#" },
      {
        "label": "Layanan",
        "children": [
          {
            "label": "Jadwal Sholat & Kajian",
            "href": "jadwal-sholat.html"
          },
          { "label": "Kunjungan Wisata Religi", "href": "#" },
          { "label": "Layanan Akad Nikah", "href": "#" },
          { "label": "ZISWAF", "href": "ziswaf.html" }
        ]
      },
      { "label": "Mimbar Jumat", "href": "#" },
      { "label": "Galeri", "href": "#" },
      {
        "label": "Tentang Kami",
        "children": [
          { "label": "Sejarah Masjid", "href": "#" },
          {
            "label": "Struktur Pengurus DKM",
            "href": "struktur-dkm.html"
          },
          { "label": "Kontak & Lokasi", "href": "#" }
        ]
      }
    ]
  }
  $site_config$::jsonb
)
on conflict (id) do nothing;

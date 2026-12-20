-- =====================================================================
-- Мисал маалыматтар (schema.sql'ден кийин иштетиңиз).
-- Кийин баарын админ-панелден өзгөртүп же өчүрүп салсаңыз болот.
-- =====================================================================

insert into public.settings (id, data) values (1, '{
  "shop_name": "TechShop",
  "phone": "+996 555 00 00 00",
  "whatsapp": "996555000000",
  "instagram": "techshop.kg",
  "telegram": "",
  "email": "",
  "hero_title_ru": "Техника, которой можно доверять",
  "hero_title_ky": "Ишенүүгө боло турган техника",
  "hero_title_en": "Electronics you can trust",
  "hero_text_ru": "Смартфоны, ноутбуки, телевизоры и аксессуары от проверенных брендов. Поможем выбрать, доставим и настроим.",
  "hero_text_ky": "Белгилүү бренддердин смартфондору, ноутбуктары, телевизорлору жана аксессуарлары. Тандоого жардам берип, жеткирип, орнотуп беребиз.",
  "hero_text_en": "Smartphones, laptops, TVs and accessories from trusted brands. We help you choose, deliver and set everything up.",
  "about_ru": "Мы продаём только оригинальную технику с официальной гарантией и проверяем каждый товар перед выдачей. Наши консультанты честно подскажут, какая модель подойдёт именно вам.",
  "about_ky": "Биз расмий кепилдиги бар оригинал техниканы гана сатабыз жана ар бир товарды берүүдөн мурун текшеребиз. Кеңешчилерибиз сизге кайсы модель ылайыктуу экенин чынчыл айтып беришет.",
  "about_en": "We sell only original products with an official warranty and check every item before handing it over. Our consultants will honestly tell you which model suits you best."
}'::jsonb)
on conflict (id) do nothing;

insert into public.categories (slug, name_ru, name_ky, name_en, icon, sort) values
  ('phones', 'Смартфоны', 'Смартфондор', 'Smartphones', 'smartphone', 1),
  ('laptops', 'Ноутбуки', 'Ноутбуктар', 'Laptops', 'laptop', 2),
  ('tv', 'Телевизоры', 'Телевизорлор', 'TVs', 'tv', 3),
  ('audio', 'Аудио', 'Аудио', 'Audio', 'headphones', 4),
  ('watches', 'Смарт-часы', 'Смарт-сааттар', 'Smartwatches', 'watch', 5),
  ('accessories', 'Аксессуары', 'Аксессуарлар', 'Accessories', 'plug', 6)
on conflict (slug) do nothing;

insert into public.branches (name_ru, name_ky, name_en, address_ru, address_ky, address_en, phone, hours, lat, lng, sort)
select 'Главный магазин', 'Башкы дүкөн', 'Main store',
       'г. Бишкек, пр. Чуй, 1', 'Бишкек ш., Чүй пр., 1', '1 Chui Ave, Bishkek',
       '+996 555 00 00 00', '10:00–20:00', 42.8746, 74.6122, 1
where not exists (select 1 from public.branches);

insert into public.products (slug, category_id, name_ru, name_ky, name_en, description_ru, description_ky, description_en,
                             price, old_price, is_featured, is_new, specs, branch_ids)
select v.slug, c.id, v.name, v.name, v.name, v.d_ru, v.d_ky, v.d_en, v.price, v.old_price, true, v.is_new, v.specs::jsonb,
       array(select id from public.branches)
from (values
  ('iphone-16-128', 'phones', 'iPhone 16 128GB',
   'Новый iPhone с чипом A18, камерой 48 Мп и кнопкой управления камерой.',
   'A18 чиби, 48 Мп камерасы жана камера баскычы бар жаңы iPhone.',
   'The new iPhone with the A18 chip, a 48 MP camera and Camera Control.',
   89990, null, true, '[{"label":"Память","value":"128 ГБ"},{"label":"Экран","value":"6.1\""}]'),
  ('galaxy-s25', 'phones', 'Samsung Galaxy S25',
   'Флагман Samsung с ярким AMOLED-экраном и мощной камерой.',
   'Жаркын AMOLED экраны жана күчтүү камерасы бар Samsung флагманы.',
   'Samsung flagship with a bright AMOLED display and a powerful camera.',
   79990, 86990, false, '[{"label":"Память","value":"256 ГБ"},{"label":"Экран","value":"6.2\""}]'),
  ('macbook-air-m3', 'laptops', 'MacBook Air 13" M3',
   'Лёгкий и тихий ноутбук для учёбы и работы, до 18 часов автономности.',
   'Окуу жана жумуш үчүн жеңил, үнсүз ноутбук, 18 саатка чейин иштейт.',
   'A light and silent laptop for study and work, up to 18 hours of battery.',
   104990, null, false, '[{"label":"Процессор","value":"Apple M3"},{"label":"ОЗУ","value":"8 ГБ"}]'),
  ('sony-wh-1000xm5', 'audio', 'Sony WH-1000XM5',
   'Беспроводные наушники с лучшим шумоподавлением.',
   'Ызы-чууну эң жакшы басуучу зымсыз кулакчын.',
   'Wireless headphones with industry-leading noise cancelling.',
   32990, 36990, false, '[{"label":"Автономность","value":"30 ч"}]')
) as v(slug, cat, name, d_ru, d_ky, d_en, price, old_price, is_new, specs)
join public.categories c on c.slug = v.cat
on conflict (slug) do nothing;

insert into public.posts (slug, type, title_ru, title_ky, title_en, body_ru, body_ky, body_en)
values ('welcome', 'news',
  'Мы открылись!', 'Биз ачылдык!', 'We are open!',
  'Добро пожаловать в наш магазин электроники. Следите за новостями и акциями на сайте.',
  'Электроника дүкөнүбүзгө кош келиңиз. Жаңылыктарды жана акцияларды сайттан көзөмөлдөңүз.',
  'Welcome to our electronics store. Follow our news and promotions on the website.')
on conflict (slug) do nothing;

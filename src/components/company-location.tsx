import Image from 'next/image';
import { getLocale } from 'next-intl/server';
import { ArrowUpRight, Building2, MapPin } from 'lucide-react';

const copy = {
  en: { kicker: 'OUR OFFICE', title: 'Find us in Vientiane.', floor: '5th floor', address: 'Ban Phonsinuan, Sisattanak District, Vientiane, Laos', directions: 'Get directions', map: 'Office location on Google Maps', photo: 'NNN Building exterior in Vientiane' },
  th: { kicker: 'สำนักงานของเรา', title: 'พบกับเราที่เวียงจันทน์', floor: 'ชั้น 5', address: 'บ้านโพนสีนวน เขตสีสัตตะนาก นครหลวงเวียงจันทน์ สปป.ลาว', directions: 'ดูเส้นทาง', map: 'ที่ตั้งสำนักงานบน Google Maps', photo: 'ด้านหน้าอาคาร NNN Building ในนครหลวงเวียงจันทน์' },
  lo: { kicker: 'ຫ້ອງການຂອງພວກເຮົາ', title: 'ພົບກັບພວກເຮົາທີ່ວຽງຈັນ', floor: 'ຊັ້ນ 5', address: 'ບ້ານໂພນສີນວນ, ເມືອງສີສັດຕະນາກ, ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ', directions: 'ເບິ່ງເສັ້ນທາງ', map: 'ທີ່ຕັ້ງຫ້ອງການໃນ Google Maps', photo: 'ດ້ານໜ້າອາຄານ NNN Building ທີ່ວຽງຈັນ' },
  'zh-CN': { kicker: '我们的办公室', title: '在万象与我们见面', floor: '5楼', address: '老挝万象市西沙达纳县 Phonsinuan 村', directions: '获取路线', map: 'Google Maps 办公室位置', photo: '万象 NNN Building 外观' },
  vi: { kicker: 'VĂN PHÒNG', title: 'Gặp chúng tôi tại Viêng Chăn.', floor: 'Tầng 5', address: 'Bản Phonsinuan, quận Sisattanak, Viêng Chăn, Lào', directions: 'Chỉ đường', map: 'Vị trí văn phòng trên Google Maps', photo: 'Mặt ngoài tòa nhà NNN Building tại Viêng Chăn' },
};

// Search by the verified building and locality; the fifth floor is shown separately.
const query = 'NNN Building, Ban Phonsinuan, Sisattanak, Vientiane, Laos';
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;

export async function CompanyLocation() {
  const locale = await getLocale();
  const t = copy[locale as keyof typeof copy] ?? copy.en;

  return (
    <section aria-labelledby="company-location-title" className="border-y border-border bg-background">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <p className="overline text-primary">{t.kicker}</p>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="company-location-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h2>
            <address className="mt-5 not-italic">
              <p className="flex items-center gap-2 text-lg font-medium"><Building2 aria-hidden="true" size={20} className="text-primary" />NNN Building <span className="text-muted-foreground">· {t.floor}</span></p>
              <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">{t.address}</p>
            </address>
          </div>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-fit shrink-0 items-center gap-3 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <MapPin aria-hidden="true" size={17} />{t.directions}<ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
        <div className="mt-9 grid overflow-hidden rounded-xl border border-border lg:grid-cols-2">
          <figure className="relative min-h-80 bg-muted sm:min-h-96">
            <Image src="/company/nnn-building.png" alt={t.photo} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-contain" />
            <figcaption className="absolute bottom-4 left-4 rounded-md border border-white/15 bg-black/75 px-4 py-2 text-sm text-white">NNN Building · {t.floor}</figcaption>
          </figure>
          <iframe title={t.map} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 sm:h-96 lg:h-full lg:min-h-96" allowFullScreen />
        </div>
      </div>
    </section>
  );
}

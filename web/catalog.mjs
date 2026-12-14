// Art direction, brand, Thai and English copy, customer action, selling points and search terms.
const rows = `
Velvet Lip|Beauty|couture|5e0014 ffd7a1|ROUJE|แดงเดียวเอาอยู่|Velvet Kiss|ลิปสติกเนื้อกำมะหยี่ สีแดงเชอร์รี|Cherry red velvet lipstick|฿490|เลือกเฉดสี|สีแน่น • เนื้อซาติน • พกง่าย|lipstick,makeup,ลิป,เครื่องสำอาง
Amber Eau|Beauty|editorial|5a2c09 ffe0ac|MAISON SOLEIL|หอมติดความทรงจำ|Amber Hour|โอ เดอ ปาร์ฟูม กลิ่นอำพัน|Amber eau de parfum|฿1,590|ลองกลิ่นใหม่|มะกรูด • อำพัน • ไม้จันทน์|fragrance,perfume,น้ำหอม
Solar Shield|Beauty|pop|004ca6 ffe633|SUNSIDE|ท้าแดดทุกทริป|Chase the Sun|กันแดดเนื้อเจล บางเบารับซัมเมอร์|Light daily sun gel|฿390|ช้อปเลย|ผิวหน้า • ผิวกาย • ใช้ได้ทุกวัน|sunscreen,sunblock,กันแดด
Silk & Shine|Beauty|couture|24100c f3cf9e|SÉLA|พลิ้วสวยทุกเส้น|Liquid Silk|แชมพูบำรุงผมผสานน้ำมันอาร์แกน|Argan oil shampoo|฿350|ดูสูตรบำรุง|แชมพู • ครีมนวด • ทรีตเมนต์|shampoo,haircare,แชมพู
Leaf Ritual|Beauty|editorial|13452a e3f7bc|MOSS LAB|ผิวฉ่ำรับเช้า|Morning Dew|เจลครีมใบบัวบก เติมความชุ่มชื้น|Hydrating cica gel cream|฿690|ดูส่วนผสม|ใบบัวบก • อโลเวรา • ทีทรี|moisturizer,cica,เจลครีม
Violet Cushion|Beauty|silk|452b72 f1d7ff|MIRA|งานผิวเล่นแสง|Soft Focus|คุชชั่นเนื้อเบา ฟินิชฉ่ำวาว|Dew finish cushion compact|฿590|หาเฉดที่ใช่|โทนชมพู • โทนกลาง • โทนเหลือง|cushion,foundation,คุชชั่น
Northern Mist|Travel|passport|68271c ffd975|NORTHBOUND|แอ่วเชียงใหม่|Chiang Mai|ไหว้พระบนดอย ชมทะเลหมอก|Hilltop temples and misty mountains|฿3,490|จองทริป|รถรับส่ง • ที่พัก • อาหารเช้า|chiang mai,เชียงใหม่,ดอย
Lagoon Villas|Travel|resort|02406a 73f6ef|ISLE VOYAGES|มัลดีฟส์ในฝัน|Maldives|พักวิลลากลางทะเล ตื่นมาพร้อมคลื่น|An overwater island escape|฿24,900|เช็กวันว่าง|วิลลาส่วนตัว • สปีดโบ๊ต • ดำน้ำ|maldives,มัลดีฟ
Alpine Rail|Travel|passport|123769 ffdf91|RIDGE TRAVEL|สวิตเซอร์แลนด์|Swiss Alps|นั่งรถไฟสายวิวฝัน ผ่านยอดเขาหิมะ|Panoramic Alpine rail holiday|฿59,900|ขอโปรแกรม|ซูริก • ลูเซิร์น • เซอร์แมท|swiss,switzerland,สวิส,สวิตเซอร์แลนด์
Smart Factory|Industry|industrial|031e4c ffa426|AXIS ROBOTICS|ยกระดับสายผลิต|Smart Factory|วางระบบแขนกลสำหรับโรงงาน|Industrial automation solutions||ขอใบเสนอราคา|ออกแบบ • ติดตั้ง • ดูแลหลังการขาย|factory,automation,robotics,manufacturing,โรงงาน,แขนกล
Warehouse Pro|Industry|blueprint|072a44 ffc640|DOCK ONE|จัดเก็บครบวงจร|Space to Grow|บริการคลังสินค้าและกระจายสินค้า|Warehousing and fulfilment||ปรึกษาทีมงาน|รับเข้า • แพ็กสินค้า • จัดส่ง|warehouse,fulfillment,storage,คลังสินค้า
Clean Energy|Industry|care|005767 bcf752|HELIO|เปลี่ยนแสงเป็นไฟ|Solar Power|ติดตั้งโซลาร์รูฟสำหรับธุรกิจ|Commercial rooftop solar||นัดสำรวจ|สำรวจพื้นที่ • คำนวณโหลด • ติดตั้ง|solar,energy,โซลาร์,พลังงาน
Skyline Condo|Property|estate|061d41 f1d298|THE AURÉL|เหนือเมืองอีกขั้น|Above Bangkok|คอนโดวิวแม่น้ำ เปิดชมห้องตัวอย่าง|Riverside residences now open|2.89 ลบ.|นัดชมโครงการ|สระลอยฟ้า • ฟิตเนส • สวนส่วนตัว|condo,real estate,คอนโด
Quiet Residence|Property|editorial|43281d fde5bf|NARA LIVING|พื้นที่ของความสุข|Room to Live|ห้องชุดพร้อมอยู่ สไตล์อบอุ่น|Fully furnished urban apartments|฿15,000|นัดชมห้อง|ค่าเช่ารายเดือน • เฟอร์นิเจอร์ครบ|apartment,interior,เช่าห้อง,ห้องชุด
Pool Villa|Property|resort|003841 ffeab3|SĀN VILLAS|ทุกวันเหมือนพักร้อน|Private Villas|บ้านเดี่ยวพร้อมสระ ในสวนส่วนตัว|Private garden pool villas|8.9 ลบ.|นัดเยี่ยมชม|ครัวเปิด • ห้องนอนวิวสวน • ลานริมสระ|pool villa,house for sale,บ้านเดี่ยว,พูลวิลล่า
Titanium Phone|Tech|spec|001b50 85dcff|NOVA MOBILE|ชัดทุกมุมมอง|Titanium Pro|สมาร์ตโฟนซีรีส์ใหม่ พร้อมให้จอง|The new titanium smartphone|฿24,900|สั่งจอง|กล้องมุมกว้าง • โหมดกลางคืน • ชาร์จไว|smartphone,mobile phone,iphone,มือถือ,สมาร์ตโฟน
Pulse Watch|Tech|industrial|180f12 ff782e|PULSE|ลุยได้ทุกวัน|Go Further|สมาร์ตวอตช์คู่ใจสายแอคทีฟ|Outdoor sports smartwatch|฿4,590|เลือกสาย|นับก้าว • จับเวลา • ติดตามกิจกรรม|smartwatch,watch,นาฬิกา
Air Notebook|Tech|silk|2b2762 e8d7ff|ARCBOOK|ไอเดียไปได้ไกล|Create Anywhere|โน้ตบุ๊กบางเบา สำหรับครีเอเตอร์|Lightweight creator laptop|฿29,990|เลือกรุ่น|จอสีสด • บอดี้โลหะ • คีย์บอร์ดมีไฟ|laptop,notebook,คอมพิวเตอร์,โน้ตบุ๊ก
Tom Yum Kitchen|Food|feast|760908 ffd13c|ครัวริมคลอง|แซ่บถึงใจ!|Tom Yum Goong|ต้มยำกุ้งแม่น้ำ หม้อเดือดหอมสมุนไพร|River prawns in spicy lemongrass broth|฿259|สั่งเลย|กินที่ร้าน • สั่งกลับบ้าน • เดลิเวอรี|tom yum,restaurant,thai food,ต้มยำ,ร้านอาหาร
Honey Toast|Food|market|763808 ffd346|BREAD CLUB|กรอบนอกฉ่ำใน|Honey Toast|โทสต์เนยสด กล้วยหอมราดน้ำผึ้ง|Buttered toast with banana and honey|฿149|ดูเมนู|อบร้อนทุกออเดอร์ • เสิร์ฟพร้อมไอศกรีม|toast,banana,โทสต์
Thai Tea Splash|Food|pop|942c06 fff0b3|ชาชื่น|ชาไทยถึงเครื่อง|Thai Milk Tea|ชาเข้ม นมหอม เขย่าสดแก้วต่อแก้ว|Freshly shaken Thai iced tea|฿49|สั่งเครื่องดื่ม|เลือกระดับหวาน • เพิ่มไข่มุกได้|milk tea,thai tea,boba,ชานม,ชาไทย
Omakase Night|Food|couture|161311 ffdba3|SEN SUSHI|คำพิเศษคืนนี้|Omakase|ซูชิแซลมอน เสิร์ฟสดจากหน้าเคาน์เตอร์|A chef’s counter sushi experience|฿1,290|จองที่นั่ง|คอร์สค่ำ • รับจองล่วงหน้า|sushi,omakase,ซูชิ,โอมากาเสะ
Berry Bakery|Food|silk|8b153f ffe0ec|PETIT FOUR|หวานพอดีคำ|Berry Sweet|เค้กครีมสดสตรอว์เบอร์รี|Fresh strawberry cream cake|฿650|สั่งเค้ก|เขียนหน้าฟรี • เลือกวันรับได้|cake,bakery,strawberry,เค้ก,เบเกอรี่
Brew Bar|Food|estate|230f09 fbc586|RIVER ROAST|เช้าที่เข้มขึ้น|Cold Brew|กาแฟสกัดเย็น เมล็ดคั่วกลาง|Medium roast cold brew coffee|฿95|สั่งล่วงหน้า|คั่วสด • บดใหม่ • พร้อมรับที่ร้าน|coffee,cafe,café,กาแฟ,คาเฟ่
Happy Hound|Pets|pop|064998 ffd650|PAW DAILY|มื้อโปรดเจ้าตูบ|Good Dog!|อาหารเม็ดรสไก่สำหรับสุนัขโต|Chicken kibble for adult dogs|฿399|เลือกขนาด|เม็ดเล็ก • ถุงซิปล็อก • พกสะดวก|dog,puppy,pet food,สุนัข,อาหารหมา
Kitten Comfort|Pets|silk|86294e ffe1ee|PURR HOME|งีบนี้นุ่มจัง|Cat Nap|เบาะนอนขนนุ่มสำหรับน้องแมว|A plush nest for your cat|฿550|เลือกสี|ถอดซักได้ • ฐานกันลื่น|kitten,cat bed,แมว
Toy Studio|Retail|school|164194 ffe653|PLAYBOX|สนุกทุกสี|Little Builders|ชุดบล็อกไม้ เติมจินตนาการวัยซน|Creative wooden building blocks|฿790|ดูชุดของเล่น|ต่อได้หลายแบบ • เล่นได้ทั้งครอบครัว|toys,playroom,ของเล่น
Glow Clinic|Health|care|852647 f9c5d6|LUNE CLINIC|เข้าใจผิวคุณ|Skin Consultation|นัดประเมินสภาพผิวที่คลินิก|Aesthetic clinic appointments||จองคิวปรึกษา|พูดคุยเรื่องผิว • วางแผนการดูแล|clinic,dermatology,aesthetic,คลินิก,ผิวหน้า
Dental Studio|Health|care|00687a 9ffcea|SMILE DENTAL|ยิ้มรับวันใหม่|Smile Check|ตรวจสุขภาพช่องปากและฟัน|Dental checkup and consultation||นัดทันตแพทย์|ตรวจฟัน • ขูดหินปูน • ดูแลเหงือก|dentist,dental,dental clinic,คลินิกทันตกรรม,ทำฟัน,ทันตกรรม
Family Hospital|Health|medical|063d8c 55ebd7|VIVA HOSPITAL|ดูแลกันทุกวัย|Family Health|โปรแกรมตรวจสุขภาพประจำปี|Annual hospital screening||นัดตรวจสุขภาพ|เลือกแพ็กเกจ • จองเวลา • พบแพทย์|hospital,health check,โรงพยาบาล,ตรวจสุขภาพ
Forest Spa|Health|estate|102e20 efdbac|BANYAN SPA|เวลาให้ตัวเอง|Pause & Breathe|นวดน้ำมันอโรมา กลิ่นป่าเขียว|Forest aroma oil massage|฿990|จองเวลา|ห้องส่วนตัว • ชาสมุนไพรหลังนวด|massage,spa,นวด,สปา
Little Steps|Education|school|004e83 ffd430|LITTLE STEPS|ก้าวแรกแสนสนุก|Open House|เปิดบ้านโรงเรียนอนุบาลสองภาษา|Bilingual kindergarten open day||ลงทะเบียน|ชมชั้นเรียน • พบคุณครู • ทดลองเรียน|school,kindergarten,preschool,โรงเรียน,อนุบาล
Back to School|Education|pop|0b428e ffe346|DAYPACK|พร้อมเปิดเทอม!|Back to School|กระเป๋านักเรียนสีใหม่ น้ำหนักเบา|Lightweight student backpacks|฿490|เลือกแบบ|ช่องใส่ขวดน้ำ • สายบุนุ่ม • ปรับสายได้|backpack,back to school,กระเป๋านักเรียน,เปิดเทอม
Campus Admission|Education|blueprint|002b61 ffe0a0|WESTBRIDGE|เลือกทางที่ชอบ|Admissions Open|เปิดรับสมัครนักศึกษาปริญญาตรี|Undergraduate applications||สมัครเรียน|บริหารธุรกิจ • วิศวกรรม • นิเทศศาสตร์|university,college,มหาวิทยาลัย,ปริญญา
Piano Academy|Education|couture|28120b f5ce82|OPUS MUSIC|เริ่มจากโน้ตแรก|Play Piano|คลาสเปียโนส่วนตัว เรียนตามจังหวะคุณ|Individual piano lessons||นัดทดลองเรียน|พื้นฐาน • อ่านโน้ต • ฝึกการแสดง|piano,music lesson,เปียโน,ดนตรี
Basketball Camp|Sports|industrial|081c43 ff993e|HOOP CAMP|ชู้ตให้สุด!|Game On|แคมป์บาสเกตบอลเยาวชน|Youth basketball training camp|฿1,590|สมัครเข้าค่าย|เลี้ยงบอล • ชู้ต • แข่งขันเป็นทีม|basketball,sport,บาส,กีฬา
Savings Club|Finance|care|005539 aff6c8|MINT SAVE|ออมทีละนิด|Small Steps|วางแผนเงินเก็บให้ถึงเป้าหมาย|Personal savings plans||เริ่มวางแผน|ตั้งเป้า • แบ่งเงิน • ติดตามผล|savings,bank,ออม,ธนาคาร
Home Cover|Finance|medical|0d3f80 f9d477|HAVEN LIFE|อุ่นใจทุกหลัง|Home Cover|แผนประกันบ้านสำหรับครอบครัว|Family home insurance||ขอรายละเอียด|เปรียบเทียบแผน • ปรึกษาตัวแทน|insurance,ประกัน
Gold Rewards|Finance|spec|081327 f8d681|AURUM|สิทธิพิเศษเหนือระดับ|Gold Rewards|เปิดโลกสิทธิพิเศษบัตรเครดิตโกลด์|Gold credit card privileges||ดูสิทธิพิเศษ|ร้านอาหาร • การเดินทาง • ช้อปปิ้ง|credit card,finance,gold card,บัตรเครดิต,สินเชื่อ
Parcel Express|Services|industrial|0c3457 ffd534|DASH EXPRESS|ส่งไวทั่วไทย|On the Move|รับพัสดุถึงหน้าร้านคุณ|Parcel pickup for online shops|฿35|เรียกรถรับของ|รับถึงที่ • เช็กสถานะ • ส่งปลายทาง|delivery,parcel,logistics,ขนส่ง,ส่งพัสดุ
Farm Power|Industry|blueprint|154423 ffdb6d|FARM PRO|แรงพร้อมลุย|Built for Fields|รถแทรกเตอร์สำหรับไร่นา|Farm tractors and equipment||ขอทดลองขับ|เตรียมดิน • ไถพรวน • ขนย้าย|tractor,farming,agriculture,เกษตร,รถไถ
Home Cleaning|Services|care|005f84 ffe05e|TIDY TIME|กลับบ้านมาพบสุข|Fresh Start|บริการทำความสะอาดบ้านและคอนโด|Home cleaning by appointment|฿590|จองแม่บ้าน|ห้องนอน • ห้องน้ำ • ห้องครัว|cleaning,maid,แม่บ้าน,ทำความสะอาด
Detail Garage|Automotive|spec|001c3b 70edff|CLEAN DRIVE|เงาทุกมุม|Mirror Finish|แพ็กเกจล้างรถและเคลือบสี|Auto wash and paint detailing|฿690|จองคิว|ล้างภายนอก • ดูดฝุ่น • เคลือบเงา|car wash,carwash,detailing,ล้างรถ
Golden Salon|Services|estate|361f0c f1c983|ATELIER HAIR|ลุคใหม่ที่ใช่|Fresh Cut|ตัดและจัดทรงโดยช่างประจำร้าน|Hair salon and styling|฿790|นัดช่าง|ปรึกษาทรง • สระ • ตัด • ไดร์|salon,haircut,ทำผม,ร้านผม
Coastal Wedding|Event|editorial|612939 ffdccd|BLOOM EVENTS|วันของเราริมทะเล|I Do, By the Sea|แพ็กเกจงานแต่งงานยามเย็น|Seaside wedding packages||นัดดูสถานที่|ซุ้มดอกไม้ • โต๊ะอาหาร • แสงเทียน|wedding,bridal,แต่งงาน
Leather Atelier|Fashion|editorial|133c30 f5dbab|MAE STUDIO|ทรงสวยทุกวัน|The Mini Tote|กระเป๋าหนังสีเขียวคอลเลกชันใหม่|The new forest green handbag|฿2,490|ชมคอลเลกชัน|สายถอดได้ • ช่องซิปใน • อะไหล่ทอง|handbag,purse,กระเป๋าถือ
Fine Jewelry|Fashion|couture|00291e ffecbc|MAISON ÈVE|แทนคำว่าตลอดไป|A Promise|แหวนเพชรเม็ดเดี่ยวบนตัวเรือนทองขาว|Solitaire engagement rings||นัดลองแหวน|เลือกตัวเรือน • วัดขนาด • สลักชื่อ|ring,jewelry,diamond,เพชร,แหวน
Summer Shades|Fashion|passport|073655 ffdc88|RAY CLUB|รับแดดในสไตล์คุณ|Summer Shades|แว่นกันแดดลายกระ รุ่นซัมเมอร์|Tortoiseshell sunglasses|฿1,290|ลองกรอบ|ทรงคลาสสิก • เลนส์โทนอุ่น|sunglasses,eyewear,แว่น
Focus Pro|Tech|spec|171924 f1cc75|FOKUS|จับทุกจังหวะ|Into Focus|กล้องสำหรับคนเล่าเรื่องผ่านภาพ|A digital camera for storytellers|฿34,900|ดูสเปก|ภาพนิ่ง • วิดีโอ • เปลี่ยนเลนส์ได้|camera,photography,กล้อง
Cool Home|Tech|medical|074589 c9f7ff|AERIS|เย็นสบายทั่วห้อง|Cool Comfort|แอร์อินเวอร์เตอร์พร้อมบริการติดตั้ง|Inverter air conditioning|฿12,900|นัดติดตั้ง|สำรวจห้อง • ติดตั้ง • แนะนำการใช้งาน|air conditioner,aircon,แอร์,เครื่องปรับอากาศ
Robo Clean|Tech|silk|25354a d8f3ff|ORBI|พักเรื่องงานบ้าน|Meet Orbi|หุ่นยนต์ดูดฝุ่น ควบคุมด้วยแอป|App controlled robot vacuum|฿6,990|ดูการทำงาน|ดูดฝุ่น • ถูพื้น • ตั้งเวลา|vacuum,robot cleaner,ดูดฝุ่น
Sofa Studio|Home|editorial|30381f f7d29b|FORMA|นั่งลงแล้วหลงรัก|Slow Living|โซฟาผ้าสีเขียวมะกอกสำหรับห้องโปรด|Olive fabric sofa collection|฿18,900|นัดลองนั่ง|เลือกผ้า • เทียบสี • จัดส่งถึงบ้าน|sofa,furniture,โซฟา,เฟอร์นิเจอร์
Tulip Delivery|Services|silk|952347 ffe2ef|BLOOM & CO|ส่งรักให้ถึงมือ|Say It in Tulips|ช่อทิวลิปสีชมพูห่อด้วยกระดาษพาสเทล|Pink tulip bouquets delivered|฿890|สั่งช่อดอกไม้|แนบการ์ด • ระบุวันส่ง • เลือกริบบิ้น|florist,tulips,flower,ดอกไม้
Citrus Pop|Food|pop|00684e f6ff54|FIZZ CLUB|ซ่าทุกสี!|Pop the Fizz|โซดาผลไม้ สดชื่นทุกกระป๋อง|Sparkling fruit drinks|฿35|เลือกรส|มะนาว • องุ่น • ยูซุ|soda,drink,beverage,โซดา,น้ำอัดลม
Grill House|Food|feast|340b08 ffb932|FIRE HOUSE|ย่างให้สุด!|Fire Up|ซี่โครงหมูบาร์บีคิว เคลือบซอสสูตรบ้าน|Flame grilled barbecue ribs|฿459|จองโต๊ะ|ย่างเตาถ่าน • เสิร์ฟพร้อมซอสและผักดอง|bbq,barbecue,grill,ปิ้งย่าง,ซี่โครง
Mango Season|Food|market|594009 ffd51d|หวานละไม|หวานฉ่ำรับร้อน|Mango Season|ข้าวเหนียวมะม่วงน้ำดอกไม้|Mango and coconut sticky rice|฿120|สั่งเลย|มะม่วงสุก • ข้าวเหนียวมูน • กะทิสด|mango,sticky rice,มะม่วง,ขนมไทย
Loy Krathong|Event|estate|2f0d55 ffd263|RIVER LIGHTS|ลอยกระทง|Loy Krathong|ค่ำคืนแห่งแสงเทียนริมสายน้ำ|A candlelit festival by the river||ดูแผนที่|ตลาดริมน้ำ • เวทีดนตรี • ซุ้มกระทง|krathong,ลอยกระทง
Songkran Splash|Event|pop|0047a0 fff223|SPLASH FEST|สาดให้สุด!|Songkran|สงกรานต์นี้ ชวนแก๊งมาสนุกด้วยกัน|Water festival and live music||ดูตารางงาน|อุโมงค์น้ำ • เวทีสด • โซนอาหาร|songkran,สงกรานต์,เล่นน้ำ
`
  .trim()
  .split('\n')
export const campaigns = rows.map((line, i) => {
  const [name, category, layout, palette, brand, headline, en, sub, english, price, cta, detail, terms] =
    line.split('|')
  const id = 12 + i,
    [tone, accent] = palette.split(' ').map((v) => '#' + v)
  const type =
    category === 'Event'
      ? 4
      : ['Health', 'Education', 'Services'].includes(category)
        ? 5
        : category === 'Industry'
          ? 3
          : layout === 'couture'
            ? 2
            : ['spec', 'silk', 'editorial'].includes(layout)
              ? 1
              : 0
  return {
    name,
    id,
    category,
    layout,
    brand,
    headline,
    en,
    sub,
    english,
    price,
    cta,
    detail,
    terms: terms.split(','),
    tone,
    accent,
    type,
    image: '/images/campaign' + id + '.webp',
    hook: en.toUpperCase(),
    prompt: [brand, sub, price && 'เริ่มต้น ' + price, detail, cta].filter(Boolean).join(' · '),
  }
})

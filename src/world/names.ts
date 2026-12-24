// Urdu place names for the road signs, keyed by the capitals the signs use.
const rows:[string,string][]=[
  ['Attabad Lake','عطا آباد جھیل'],['Naltar Forest','نلتر جنگل'],['Karimabad','کریم آباد'],['Hunza Valley','وادی ہنزہ'],['Khunjerab Pass','درہ خنجراب'],['Satpara Shore','سدپارہ'],['Shangrila Point','شنگریلا'],
  ['Sarfaranga','سرفرنگا'],['Katpana Dunes','کتپنا'],['Indus Gate','دریائے سندھ'],['Indus Gorge','سندھ گھاٹی'],['Shigar Road','شگر روڈ'],['Skardu Bazaar','سکردو بازار'],
  ['Peshawar','پشاور'],['Rashakai','رشکئی'],['Swabi','صوابی'],['Islamabad','اسلام آباد'],
  ['Ormara','اورماڑہ'],['Hingol Cliffs','ہنگول'],['Pasni','پسنی'],['Kund Malir','کنڈ ملیر'],['Buzi Pass','بوزی پاس'],['Gwadar','گوادر'],
  ['Kalam','کالام'],['Swat River','دریائے سوات'],['Ushu Forest','اوشو جنگل'],['Matiltan','مٹلتان'],['Utror Climb','اتروڑ'],['Mahodand Lake','جھیل مہوڈنڈ'],
  ['Sadpara Lake','سدپارہ جھیل'],['Deosai Plains','دیوسائی'],['Bara Pani','بڑا پانی'],['Sheosar Top','شیوسر'],['Chilam Descent','چلم'],['Astore','استور']
]
export const urduNames:Record<string,string>=Object.fromEntries(rows.map(([a,b])=>[a.toUpperCase(),b]))

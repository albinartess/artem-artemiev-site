export const PRODUCTS=[
 {id:'ipf',short:'CUSTOM 900',name:'Индивидуальная купель',kind:'По индивидуальному чертежу',shape:'Круглая · 6 граней внутри',size:'Ø 1772 мм',height:'1165 мм',volume:'900 л',capacity:'Не указана',material:'AISI 304 · 2 мм',heating:'По проекту',detail:'Точная геометрия по сборочным листам.',width:1.772,depth:1.772,h:1.165,n:6,drawn:true},
 {id:'d1600',short:'Д1600',name:'Чан-фурако Д1600',kind:'Чан с дровяной печью',shape:'6 граней',size:'Ø 1640 мм',height:'Не указана',volume:'900 л',capacity:'3–4 чел.',material:'AISI 304 · 2 мм¹',heating:'Дровяная печь',detail:'Компактный вариант для небольшой компании.',width:1.64,depth:1.64,h:1.12,n:6,hot:true},
 {id:'d1800',short:'Д1800',name:'Чан-фурако Д1800',kind:'Чан с дровяной печью',shape:'8 граней',size:'Ø 1840 мм',height:'Не указана',volume:'1100 л',capacity:'4–5 чел.',material:'AISI 304 · 2 мм¹',heating:'Дровяная печь',detail:'Больше пространства для отдыха с семьёй.',width:1.84,depth:1.84,h:1.12,n:8,hot:true},
 {id:'oval',short:'ОВАЛЬНАЯ',name:'Овальная погружная купель',kind:'Для холодной воды',shape:'Овальная, гранёная',size:'1550 × 750 мм',height:'1200 мм',volume:'Не указан',capacity:'1–2 чел.',material:'AISI 304 · 2/3 мм¹',heating:'Опция по запросу',detail:'Узкая компоновка для бани и террасы.',width:1.55,depth:.75,h:1.2,n:14,hot:false}
];
export const byId=id=>PRODUCTS.find(p=>p.id===id)||PRODUCTS[0];
export const comparisonRows=[['Форма','shape'],['Габарит','size'],['Высота','height'],['Объём воды','volume'],['Вместимость','capacity'],['Нагрев','heating'],['Чаша','material']];

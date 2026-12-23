(() => {
  'use strict';
  const labels = {
    girya: ['ГИРЯ', ['Тренировка','Программа','Прогресс'], ['Записать подход','Следующая неделя','Обновить график']],
    budget: ['ВМЕСТЕ', ['Обзор','Конверты','Накопления'], ['Добавить расход 500 ₽','Распределить 1 000 ₽','Отложить 1 000 ₽']],
    diary: ['ДНЕВНИК УСПЕХА',['Сегодня','История'],['Добавить успех','Следующий день']],
    recipe: ['ПО ВКУСУ',['Рецепты','Избранное'],['В избранное','Следующий рецепт']],
    calc: ['КАЛЬКУЛЯТОР ВК',['Ввод данных','Результат'],['+ 1 человек','Пересчитать']],
    snake: ['ЗМЕЙКА',['Игра','Результат'],['Сделать ход','Новая партия']]
  };
  const n = v => new Intl.NumberFormat('ru-RU').format(v);
  const stat=(l,v)=>'<div class="demo-stat"><small>'+l+'</small><strong>'+v+'</strong></div>';
  const stats=(...a)=>'<div class="demo-stats">'+a.join('')+'</div>';
  const row=(l,v)=>'<div class="demo-row"><span>'+l+'</span><b>'+v+'</b></div>';
  const meter=(v)=>'<div class="demo-meter"><i style="width:'+Math.min(100,v)+'%"></i></div>';
  const heading=(h,s)=>'<h4>'+h+'</h4><small>'+s+'</small>';
  const bars=(a)=>'<div class="demo-bars" aria-hidden="true">'+a.map(v=>'<i style="height:'+v+'%"></i>').join('')+'</div>';
  const views={
    girya:(t,s)=>t===0?heading('Тренировка А','Сегодня · Гиря 16 кг')+stats(stat('Подходов',s.sets),stat('Объём',n(s.sets*160)+' кг'))+row('Махи гирей','10 повторов')+meter(s.sets/6*100):t===1?heading('Моя программа','Неделя '+s.week+' · 3 тренировки')+row('А · Ноги и спина','3×10')+row('Б · Жим и тяга','4×6')+row('В · Круговая','20 мин'):heading('Прогресс','Условные результаты за 7 дней')+stats(stat('Объём недели',n(2400+s.sets*160)+' кг'),stat('Тренировок',3))+bars([24,49,38,64,57,79,Math.min(100,70+s.sets*5)]),
    budget:(t,s)=>t===0?heading('Бюджет на месяц','Демонстрационная семья')+stats(stat('Поступления','80 000 ₽'),stat('Остаток',n(80000-s.exp-s.save)+' ₽'))+row('Расходы',n(s.exp)+' ₽')+meter(s.exp/80000*100):t===1?heading('Конверты','План расходов на месяц')+row('Продукты',n(12000+s.alloc)+' ₽')+meter((12000+s.alloc)/20000*100)+row('Транспорт','6 000 ₽')+meter(60)+row('Дом','8 000 ₽'):heading('Накопления','Цель · Финансовая подушка')+stats(stat('Накоплено',n(s.save)+' ₽'),stat('Цель','100 000 ₽'))+meter(s.save/100000*100)+row('Прогресс',Math.floor(s.save/1000)+'%'),
    diary:(t,s)=>t===0?heading('Три успеха дня','Маленькие достижения имеют значение')+'<div class="demo-coins">'+Array.from({length:s.wins},()=>'<i>★</i>').join('')+'</div>'+row('Утреннее движение','✓')+row('Важное дело',s.wins>1?'✓':'—')+row('Время для себя',s.wins>2?'✓':'—'):heading('История успехов','День '+s.day)+stats(stat('Успехов',s.wins),stat('Дней',s.day))+bars([35,60,55,80,40,85]),
    recipe:(t,s)=>heading(t?'Избранное':'Что приготовить?','Демонстрационная книга рецептов')+row('🥗 Овощной салат',s.fav?'♥':'15 мин')+row('🍲 Суп с чечевицей','35 мин')+row('🍝 Паста с томатами','25 мин')+(t&&s.fav?'<small>Салат добавлен в избранное.</small>':''),
    calc:(t,s)=>heading(t?'Расход воды':'Расчёт водопотребления','Условный пример · не для проектирования')+stats(stat('Человек',s.people),stat('Норма примера','100 л/сут'))+row('Суточный объём',n(s.people*0.1)+' м³')+meter(Math.min(100,s.people*10)),
    snake:(t,s)=>{let cells=Array.from({length:60},(_,i)=>'<i class="'+(i===23?'food':([s.pos,(s.pos+59)%60,(s.pos+58)%60].includes(i)?'snake':''))+'"></i>').join('');return heading(t?'Результат игры':'Змейка','Мини-демо · нажми «Сделать ход»')+'<div class="demo-snake-grid" aria-hidden="true">'+cells+'</div>'+row('Очки',s.score)}
  };
  document.querySelectorAll('[data-demo]').forEach(shell=>{
    const id=shell.dataset.demo,d=labels[id];if(!d)return;
    const s={sets:2,week:1,exp:32000,save:15000,alloc:0,wins:1,day:1,fav:false,people:4,pos:16,score:0};let tab=0;
    shell.innerHTML='<div class="demo-toolbar"><span>'+d[0]+'</span><span>Интерактивное демо</span></div><div class="demo-body"><div class="demo-tabs" role="group" aria-label="Экраны демонстрации"></div><div class="demo-content" aria-live="polite"></div><button type="button" class="demo-action"></button><p class="demo-notice">Условные данные · без регистрации</p></div>';
    const tabs=shell.querySelector('.demo-tabs'),content=shell.querySelector('.demo-content'),action=shell.querySelector('.demo-action');
    d[1].forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',()=>{tab=i;draw()});tabs.append(b)});
    function draw(){[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));content.innerHTML=views[id](tab,s);action.textContent=d[2][tab];if(id==='diary'&&tab===0&&s.wins>=3)action.textContent='Начать новый день';if(id==='recipe'&&tab===0&&s.fav)action.textContent='Убрать из избранного';if(id==='budget'&&tab===0&&s.exp+s.save>=80000)action.disabled=true;else action.disabled=false;content.style.animation='none';void content.offsetWidth;content.style.animation=''}
    action.addEventListener('click',()=>{if(id==='girya'){if(tab===1)s.week=s.week%8+1;else s.sets=s.sets%8+1}if(id==='budget'){if(tab===0)s.exp=Math.min(80000-s.save,s.exp+500);if(tab===1)s.alloc=(s.alloc+1000)%10000;if(tab===2)s.save=Math.min(80000-s.exp,s.save+1000)}if(id==='diary'){if(tab===1)s.day++;else if(s.wins===3){s.day++;s.wins=1}else s.wins++}if(id==='recipe'){s.fav=!s.fav;if(tab===1)tab=0}if(id==='calc'){s.people=s.people%10+1;if(tab===0)tab=1}if(id==='snake'){if(tab===1){s.pos=16;s.score=0;tab=0}else{s.pos=(s.pos+1)%60;if(s.pos===23)s.score+=10}}draw()});
    draw();
  });
})();

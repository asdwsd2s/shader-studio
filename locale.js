'use strict'
const translations = {
  "Library": "Библиотека",
  "Export": "Экспорт",
  "Preview": "Просмотр",
  "Animated WebGL material": "Анимированный материал WebGL",
  "Pause": "Пауза",
  "Restart": "В начало",
  "Aspect ratio": "Пропорции кадра",
  "Auto": "Авто",
  "Hide interface": "Скрыть интерфейс",
  "Hide interface (F)": "Скрыть интерфейс (F)",
  "Material settings": "Настройка материала",
  "Previous material": "Предыдущий материал",
  "Next material": "Следующий материал",
  "Add to favorites": "В избранное",
  "Color": "Цвет",
  "HEX color": "Цвет в формате HEX",
  "Palette": "Палитра",
  "Custom color": "Свой цвет",
  "Shuffle": "Перемешать",
  "Reset settings": "Вернуть исходные параметры",
  "Materials": "Материалы",
  "Show interface": "Вернуть интерфейс",
  "Show interface (Esc)": "Вернуть интерфейс (Esc)",
  "Close": "Закрыть",
  "Categories": "Категории",
  "No favorites yet. Select the heart next to a material’s name to save it here.": "В избранном пока пусто. Нажмите на сердце рядом с названием, чтобы сохранить материал.",
  "Format": "Формат",
  "PNG size": "Размер PNG",
  "Code": "Код",
  "Frame to download": "Кадр для скачивания",
  "Copy": "Копировать",
  "Download": "Скачать",
  "Optics": "Оптика",
  "Nature": "Природа",
  "Space": "Космос",
  "Graphics": "Графика",
  "Ridges": "Рёбра",
  "Bend": "Изгиб",
  "Structure": "Структура",
  "Glow": "Сияние",
  "Rays": "Лучи",
  "Height": "Высота",
  "Weave": "Плетение",
  "Folds": "Складки",
  "Sharpness": "Резкость",
  "Waves": "Волны",
  "Spectrum": "Спектр",
  "Iridescence": "Перелив",
  "Ripples": "Рябь",
  "Grid": "Сетка",
  "Corona": "Корона",
  "Density": "Плотность",
  "Offset": "Смещение",
  "Dots": "Точки",
  "Clouds": "Облака",
  "Depth": "Глубина",
  "Detail": "Детали",
  "Distortion": "Искажение",
  "Scale": "Масштаб",
  "Speed": "Скорость",
  "Play": "Запустить",
  "Purple": "Фиолетовый",
  "Blue": "Синий",
  "Mint": "Мятный",
  "Gold": "Золотой",
  "Pink": "Розовый",
  "White": "Белый",
  "Remove from favorites": "Убрать из избранного",
  "All": "Все",
  "Favorites": "Избранное",
  "Preparing PNG…": "Подготовка PNG…",
  "Could not save the frame. Try a smaller size.": "Не удалось сохранить кадр. Выберите меньший размер.",
  "Frame without controls": "Кадр без интерфейса",
  "MB": "МБ",
  "Choose a smaller size for this device.": "Выберите меньший размер для этого устройства.",
  "WebGL 1 fragment shader. The first line contains your settings.": "Фрагментный шейдер для WebGL 1. Настройки указаны в первой строке.",
  "A standalone animation with your selected aspect ratio. Works offline.": "Страница с анимацией и выбранными пропорциями. Работает без сети.",
  "Copied": "Скопировано",
  "Selected": "Выделено",
  "WebGL is unavailable. Showing still previews. Enable hardware acceleration and reload the page.": "WebGL недоступен. Показаны статичные превью. Включите аппаратное ускорение и обновите страницу.",
  "Shader Studio — Interactive materials": "Shader Studio — интерактивные материалы",
  "Customize 16 animated WebGL backgrounds. Adjust light, color and motion, then export PNG, HTML or GLSL.": "16 анимированных WebGL-материалов. Настройте свет, цвет и движение, сохраните изображение или экспортируйте HTML и GLSL."
}
const languageKey='shader-studio.language'
let language='en'
try{if(localStorage.getItem(languageKey)==='ru')language='ru'}catch{}
const tr=english=>language==='ru' ? translations[english] ?? english : english
const languageButton=document.querySelector('#language')

// Bind the original text nodes once, before buttons receive their SVG icons.
const localize=[]
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walker.nextNode()){
  const node=walker.currentNode, original=node.data
  if(Object.hasOwn(translations,original.trim())){
    localize.push(()=>node.data=original.replace(original.trim(),tr(original.trim())))
  }
}
for(const el of document.querySelectorAll('[aria-label],[title],[alt],meta[name=description],title')){
  for(const attr of ['aria-label','title','alt','content']){
    const text=el.getAttribute(attr)
    if(text && Object.hasOwn(translations,text))localize.push(()=>el.setAttribute(attr,tr(text)))
  }
}
const pageTitle=document.title
function applyLanguage(){
  document.documentElement.lang=language
  document.title=tr(pageTitle)
  localize.forEach(update=>update())
  languageButton.lang=language==='en'?'ru':'en'
  languageButton.textContent=languageButton.lang.toUpperCase()
  languageButton.title=languageButton.ariaLabel=language==='en'?'Переключить на русский':'Switch to English'
}
applyLanguage()

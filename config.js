/* ЗДЕСЬ МЕНЯЮТСЯ ЦЕНЫ, ТОВАРЫ И КОНТАКТЫ. Остальные файлы трогать не нужно. */
const SHOP = {
  phone: "996706399176",              // WhatsApp и Telegram, только цифры
  phoneText: "+996 706 399 176",
  instagram: "https://www.instagram.com/kepki_ozhet_almaty_/",
  rate: 0.1884,                       // сколько сомов в 1 тенге (НБКР, 23.12.2026)
};

const C = {
  milk: ["Молочный", "#f1ead0"], black: ["Чёрный", "#1b1a1d"], sand: ["Песочный", "#c3a273"],
  choco: ["Шоколад", "#47271f"], graphite: ["Графит", "#53565a"], mocha: ["Мокко", "#85706a"],
  sage: ["Серо-зелёный", "#9aa39a"], wine: ["Бордо", "#5a1a29"], grey: ["Серый", "#8d8d8b"],
  beige: ["Бежевый", "#c9ae93"], caramel: ["Карамель", "#a37f66"], powder: ["Пудровый", "#c79a96"],
};

/* price: оптовая цена в ТЕНГЕ. Чтобы задать точную цену в сомах, добавьте som: 850
   cut: какие куски фото показывать [отступ сверху, высота] при размере фото 1080x1440 */
const PRODUCTS = [
  { id: "kapor-rubchik", name: "Капор с козырьком, рубчик", price: 4500, img: "img/kapor-rubchik.jpg",
    cut: [[338, 1100]], note: "Крупный рубчик, металлический люверс, завязки",
    colors: ["black", "mocha", "sand", "milk", "choco", "graphite"] },
  { id: "kapor-ris", name: "Капор с козырьком, фактурный", price: 4200, img: "img/kapor-ris.jpg",
    cut: [[308, 1100]], note: "Плотная зернистая вязка, металлический люверс, завязки",
    colors: ["milk", "sand", "sage", "choco", "graphite", "mocha"] },
  { id: "kosynka-azhur", name: "Косынка ажурная", price: 3300, img: "img/kosynka-azhur.jpg",
    cut: [[178, 380], [720, 720]], note: "Ажурный узор, мелкие блёстки, на завязках",
    colors: ["caramel", "beige", "milk", "choco", "black", "powder", "grey"] },
  { id: "kosynka-paietki", name: "Косынка с пайетками", price: 2300, img: "img/kosynka-paietki.jpg",
    cut: [[92, 550], [812, 550]], note: "Рубчик с россыпью пайеток, на пуговице",
    colors: ["milk", "black", "choco", "beige", "wine", "mocha"] },
  { id: "kosynka-pugovica", name: "Косынка на пуговице", price: 1800, img: "img/kosynka-pugovica.jpg",
    cut: [[260, 1100]], note: "Мягкий рубчик, крупная пуговица",
    colors: ["wine", "mocha", "grey", "milk", "black", "sage", "choco", "sand"] },
];

const CITIES = ["Бишкек", "Ош", "Чуйская область", "Иссык-Кульская область", "Нарынская область",
  "Таласская область", "Джалал-Абадская область", "Ошская область", "Баткенская область"];

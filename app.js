// ==========================================================================
// IMPORTAÇÕES FIREBASE SDK 12.16.0 & CONFIGURAÇÃO
// ==========================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgNyraq49ppwpBjCTlUmG-MtVCZ7eC78Y",
  authDomain: "projetoecommerce-b445d.firebaseapp.com",
  projectId: "projetoecommerce-b445d",
  storageBucket: "projetoecommerce-b445d.firebasestorage.app",
  messagingSenderId: "432615766504",
  appId: "1:432615766504:web:0741d66f5f9b8f6f554c5d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ==========================================================================
// BASE DE DADOS DOS PRODUTOS
// ==========================================================================
const mockProducts = {
  social: [
    { id: 'soc-1',  name: 'Blazer Cyber-Gothic V1',   priceUSD: 85,  image: './img/social1.avif' },
    { id: 'soc-2',  name: 'Sobretudo Tribal Tech',    priceUSD: 95,  image: './img/social2.avif' },
    { id: 'soc-3',  name: 'Camisa Tailored Metal',    priceUSD: 105, image: './img/social3.avif' },
    { id: 'soc-4',  name: 'Colete Industrial',        priceUSD: 115, image: './img/social4.avif' },
    { id: 'soc-5',  name: 'Jaqueta Cyber Executive',  priceUSD: 125, image: './img/social5.avif' },
    { id: 'soc-6',  name: 'Camisa Gothic Dark',       priceUSD: 135, image: './img/social6.jpg' },
    { id: 'soc-7',  name: 'Terno Neon Accent',        priceUSD: 145, image: './img/social7.jpg' },
    { id: 'soc-8',  name: 'Calça Alfaiataria Cyber',  priceUSD: 155, image: './img/social8.jpg' },
    { id: 'soc-9',  name: 'Sobretudo Couro Synthetic',priceUSD: 165, image: './img/social9.jpg' },
    { id: 'soc-10', name: 'Blazer Tribal Custom',     priceUSD: 175, image: './img/social10.jpg' }
  ],
  esportiva: [
    { id: 'esp-1',  name: 'Hoodie Tribal Metalcore 1', priceUSD: 45,  image: './img/esportiva1.jpg' },
    { id: 'esp-2',  name: 'Hoodie Tribal Metalcore 2', priceUSD: 53,  image: './img/esportiva2.jpg' },
    { id: 'esp-3',  name: 'Regata Cyber Gym',          priceUSD: 61,  image: './img/esportiva3.jpg' },
    { id: 'esp-4',  name: 'Calça Jogger Industrial 1', priceUSD: 69,  image: './img/esportiva4.jpg' },
    { id: 'esp-5',  name: 'Shorts Techwear',           priceUSD: 77,  image: './img/esportiva5.jpg' },
    { id: 'esp-6',  name: 'Jaqueta Windbreaker Cyber', priceUSD: 85,  image: './img/esportiva6.jpg' },
    { id: 'esp-7',  name: 'Moletom Oversized Tribal',  priceUSD: 93,  image: './img/esportiva7.jpg' },
    { id: 'esp-8',  name: 'Camiseta DryFit Metalcore', priceUSD: 101, image: './img/esportiva8.avif' },
    { id: 'esp-9',  name: 'Calça Jogger Industrial 2', priceUSD: 109, image: './img/esportiva9.webp' },
    { id: 'esp-10', name: 'Jaqueta Sport Cyber',       priceUSD: 117, image: './img/esportiva10.avif' }
  ],
  calcados: [
    { id: 'calc-1',  name: 'Bota Industrial Platform 1', priceUSD: 110, image: './img/calcado1.jpg' },
    { id: 'calc-2',  name: 'Sneaker Cyber-Goth',         priceUSD: 125, image: './img/calcado2.webp' },
    { id: 'calc-3',  name: 'Coturno Heavy Metalcore',    priceUSD: 140, image: './img/calcado3.webp' },
    { id: 'calc-4',  name: 'Bota Combat Cyber',          priceUSD: 155, image: './img/calcado4.webp' },
    { id: 'calc-5',  name: 'Tênis Chunky Tribal',        priceUSD: 170, image: './img/calcado5.webp' },
    { id: 'calc-6',  name: 'Bota Industrial Platform 2', priceUSD: 185, image: './img/calcado6.webp' },
    { id: 'calc-7',  name: 'Sneaker High-Top Tech',      priceUSD: 200, image: './img/calcado7.webp' },
    { id: 'calc-8',  name: 'Coturno Buckle Straps',      priceUSD: 215, image: './img/calcado8.jpg' },
    { id: 'calc-9',  name: 'Bota Neo-Gothic Platform',   priceUSD: 230, image: './img/calcado9.webp' },
    { id: 'calc-10', name: 'Tênis Runner Metalcore',     priceUSD: 245, image: './img/calcado10.webp' }
  ]
};

let cart = [];
let usdToBrlRate = 5.20;
let currentUser = null;

// ==========================================================================
// INICIALIZAÇÃO
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  renderProducts();
  initCarousel();
  fetchCurrency();
  initExitIntentModal();
  initChatbot();
  initCheckout();
  initAuthSystem();
});

// ==========================================================================
// ROUTER SPA + EFEITO GLITCH DE TELA CHEIA
// ==========================================================================
function triggerGlitchEffect() {
  const overlay = document.getElementById('glitch-overlay');
  if (!overlay) return;
  
  overlay.classList.remove('active');
  void overlay.offsetWidth; // Force Reflow
  overlay.classList.add('active');
}

function initRouter() {
  const links = document.querySelectorAll('.nav-link');
  const views = document.querySelectorAll('.page-view');

  const handleRoute = () => {
    triggerGlitchEffect(); // Executa o Glitch a cada troca de página

    const hash = window.location.hash || '#home';
    views.forEach(v => v.classList.remove('active'));
    links.forEach(l => l.classList.remove('active'));

    const targetView = document.querySelector(`#view-${hash.replace('#', '')}`);
    const activeLink = document.querySelector(`.nav-link[href="${hash}"]`);

    if (targetView) targetView.classList.add('active');
    if (activeLink) activeLink.classList.add('active');
  };

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

// ==========================================================================
// AUTENTICAÇÃO FIREBASE (LOGIN, INSCEVA-SE & PERFIL NO FIRESTORE)
// ==========================================================================
function initAuthSystem() {
  const tabLoginBtn = document.getElementById('tab-login-btn');
  const tabRegBtn = document.getElementById('tab-register-btn');
  const formLogin = document.getElementById('form-login');
  const formReg = document.getElementById('form-register');
  const authBox = document.getElementById('auth-box');
  const userProfileBox = document.getElementById('user-profile-box');
  const btnLogout = document.getElementById('btn-logout');

  // Alternar abas
  tabLoginBtn.onclick = () => {
    tabLoginBtn.classList.add('active');
    tabRegBtn.classList.remove('active');
    formLogin.classList.add('active');
    formReg.classList.remove('active');
  };

  tabRegBtn.onclick = () => {
    tabRegBtn.classList.add('active');
    tabLoginBtn.classList.remove('active');
    formReg.classList.add('active');
    formLogin.classList.remove('active');
  };

  // Cadastro / Inscreva-se
  formReg.onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // Salva os dados do perfil no Firestore
      await setDoc(doc(db, "usuarios", uid), {
        name: name,
        email: email,
        createdAt: new Date().toISOString()
      });

      alert("Perfil criado com sucesso no Banco de Dados!");
      formReg.reset();
    } catch (error) {
      alert("Erro ao criar perfil: " + error.message);
    }
  };

  // Login
  formLogin.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Acesso autorizado!");
      formLogin.reset();
    } catch (error) {
      alert("Falha no login: E-mail ou senha incorretos.");
    }
  };

  // Logout
  btnLogout.onclick = () => {
    signOut(auth);
  };

  // Monitor de Estado de Autenticação
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    const navProfileLink = document.getElementById('nav-profile-link');

    if (user) {
      authBox.style.display = 'none';
      userProfileBox.style.display = 'block';

      // Preenche dados do perfil
      document.getElementById('user-display-email').innerText = user.email;
      
      // Busca nome do usuário no Firestore
      try {
        const docRef = doc(db, "usuarios", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          document.getElementById('user-display-name').innerText = docSnap.data().name;
          document.getElementById('client-name').value = docSnap.data().name; // Preenche checkout
        } else {
          document.getElementById('user-display-name').innerText = "Agente Cyber";
        }
      } catch (err) {
        console.error("Erro ao carregar dados do usuário: ", err);
      }

      document.getElementById('client-email').value = user.email; // Preenche checkout
      if (navProfileLink) navProfileLink.innerHTML = `<i class="fa-solid fa-user-check"></i> Perfil`;
    } else {
      authBox.style.display = 'block';
      userProfileBox.style.display = 'none';
      if (navProfileLink) navProfileLink.innerHTML = `<i class="fa-solid fa-user"></i> Entrar / Inscreva-se`;
    }
  });
}

// ==========================================================================
// DEMAIS FUNÇÕES DO SISTEMA (RENDER, CARRINHO, API, BANNER)
// ==========================================================================
function renderProducts() {
  ['social', 'esportiva', 'calcados'].forEach(category => {
    const container = document.getElementById(`grid-${category}`);
    if (!container) return;

    container.innerHTML = mockProducts[category].map(prod => `
      <div class="product-card">
        <img src="${prod.image}" alt="${prod.name}" loading="lazy" onerror="this.onerror=null; if(this.src.endsWith('.jpg')) this.src=this.src.replace('.jpg', '.png');">
        <div>
          <div class="product-title">${prod.name}</div>
          <div class="product-price">$ ${prod.priceUSD.toFixed(2)}</div>
        </div>
        <button class="cyber-btn" onclick="addToCart('${prod.id}', '${prod.name}', ${prod.priceUSD})">
          + COMPRAR
        </button>
      </div>
    `).join('');
  });
}

window.addToCart = function(id, name, priceUSD) {
  cart.push({ id, name, priceUSD });
  updateCartUI();
  alert(`${name} adicionado ao carrinho!`);
};

function updateCartUI() {
  document.getElementById('cart-count').innerText = cart.length;
  const cartItemsContainer = document.getElementById('cart-items');
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p>Seu carrinho está vazio.</p>';
  } else {
    cartItemsContainer.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br>
          <small>$ ${item.priceUSD.toFixed(2)}</small>
        </div>
        <button class="cyber-btn" style="width: auto; padding: 0.2rem 0.5rem;" onclick="removeFromCart(${index})">X</button>
      </div>
    `).join('');
  }

  calculateTotals();
}

window.removeFromCart = function(index) {
  cart.splice(index, 1);
  updateCartUI();
};

async function fetchCurrency() {
  try {
    const res = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL');
    const data = await res.json();
    if (data.USDBRL) {
      usdToBrlRate = parseFloat(data.USDBRL.bid);
      document.getElementById('usd-rate').innerText = usdToBrlRate.toFixed(2);
      calculateTotals();
    }
  } catch (err) {
    console.error("Erro ao buscar cotação de moedas. Usando fallback.", err);
  }
}

function calculateTotals() {
  const totalUSD = cart.reduce((acc, curr) => acc + curr.priceUSD, 0);
  const totalBRL = totalUSD * usdToBrlRate;

  document.getElementById('total-usd').innerText = `$ ${totalUSD.toFixed(2)}`;
  document.getElementById('total-brl').innerText = `R$ ${totalBRL.toFixed(2)}`;
}

function initCarousel() {
  let slides = document.querySelectorAll('.carousel-slide');
  let currentSlide = 0;
  if (slides.length === 0) return;

  setInterval(() => {
    slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 4000);
}

function initExitIntentModal() {
  const modal = document.getElementById('exit-modal');
  const closeBtn = document.getElementById('close-modal');
  let shown = false;

  document.addEventListener('mouseleave', (e) => {
    if (e.clientY <= 0 && !shown) {
      modal.style.display = 'flex';
      shown = true;
    }
  });

  closeBtn.addEventListener('click', () => modal.style.display = 'none');
  document.getElementById('claim-coupon').addEventListener('click', () => {
    alert('Cupom METAL10 ativado!');
    modal.style.display = 'none';
  });
}

function initChatbot() {
  const trigger = document.getElementById('chat-trigger');
  const windowEl = document.getElementById('chat-window');
  const closeBtn = document.getElementById('chat-close-btn');
  const sendBtn = document.getElementById('chat-send');
  const inputEl = document.getElementById('chat-input');
  const messagesEl = document.getElementById('chat-messages');

  trigger.onclick = () => windowEl.style.display = 'flex';
  closeBtn.onclick = () => windowEl.style.display = 'none';

  const sendMessage = () => {
    const text = inputEl.value.trim();
    if (!text) return;

    messagesEl.innerHTML += `<div class="user-msg">${text}</div>`;
    inputEl.value = '';

    setTimeout(() => {
      let botResponse = "Entendido. Acesse a guia de categorias para conferir nossos drops exclusivos.";
      if (text.toLowerCase().includes('tamanho')) botResponse = "Nossas peças usam modelagem Oversized Streetwear.";
      if (text.toLowerCase().includes('frete')) botResponse = "Enviamos para todo o Brasil via Sedex Cyber-Speed.";
      
      messagesEl.innerHTML += `<div class="bot-msg">${botResponse}</div>`;
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }, 600);
  };

  sendBtn.onclick = sendMessage;
  inputEl.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
}

function initCheckout() {
  const form = document.getElementById('checkout-form');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Seu carrinho está vazio!');
      return;
    }

    const name = document.getElementById('client-name').value;
    const email = document.getElementById('client-email').value;
    const totalUSD = cart.reduce((acc, item) => acc + item.priceUSD, 0);
    const totalBRL = totalUSD * usdToBrlRate;

    const orderData = {
      client: { name, email },
      userId: currentUser ? currentUser.uid : 'anonimo',
      items: cart,
      totalUSD: totalUSD.toFixed(2),
      totalBRL: totalBRL.toFixed(2),
      createdAt: new Date().toISOString()
    };

    const finishBtn = document.getElementById('btn-finish');
    finishBtn.innerText = "PROCESSANDO...";
    finishBtn.disabled = true;

    try {
      const docRef = await addDoc(collection(db, "pedidos"), orderData);
      alert(`Pedido #${docRef.id} registrado no Firebase com sucesso! Comprovante enviado para ${email}.`);
      cart = [];
      updateCartUI();
      form.reset();
      window.location.hash = '#home';
    } catch (error) {
      console.error("Erro ao salvar no Firebase: ", error);
      alert("Falha ao registrar pedido.");
    } finally {
      finishBtn.innerText = "FINALIZAR COMPRA";
      finishBtn.disabled = false;
    }
  });
}
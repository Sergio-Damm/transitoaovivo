// --- 1. Adsense space control ---
document.addEventListener('DOMContentLoaded', function() {
    var adContainers = document.querySelectorAll('.ad-container-wrapper');
    adContainers.forEach(function(adContainer) {
        var adIns = adContainer.querySelector('.adsbygoogle');
        if (adIns) {
            var observer = new MutationObserver(function(mutations) {
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'data-ad-status') {
                        var status = adIns.getAttribute('data-ad-status');
                        if (status === 'filled') {
                            adContainer.classList.add('py-5');
                            observer.disconnect();
                        } else if (status === 'unfilled' || status === 'timeout') {
                            adContainer.classList.remove('py-5');
                        }
                    }
                });
            });
            observer.observe(adIns, { attributes: true, attributeFilter: ['data-ad-status'] });
        }
    });
});

// --- 2. back to top button ---
function updateFooterStyle() {
  const button = document.getElementById("btn-back-to-top");
  const footer = document.getElementById("my-footer");
  if (!button || !footer) return;

  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const footerOffset = footer.offsetTop;
  const winHeight = window.innerHeight;

  if (scrollTop + winHeight >= footerOffset) {
    button.classList.add("on-footer");
  } else {
    button.classList.remove("on-footer");
  }
}

function updateScrollStyle() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  if (scrollTop > 20) {
    document.body.classList.add("scrolled");
  } else {
    document.body.classList.remove("scrolled");
  }
}

window.addEventListener("scroll", function () {
  updateFooterStyle();
  updateScrollStyle();
});

document.addEventListener("DOMContentLoaded", function () {
  const button = document.getElementById("btn-back-to-top");
  if (!button) return;

  button.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Inicialização
  updateFooterStyle();
  updateScrollStyle();
});

// --- 3. imagens (fallback e delay de 5 segundos) ---
document.addEventListener('DOMContentLoaded', () => {
    const TIMEOUT_MS = 5000;
    const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    const DOMINIO_CET = ["cameras", "cetsp", "com", "br"].join(".");

    document.querySelectorAll('.img-fallback').forEach(img => {
        // Se for câmera CET-SP (ex.: cams230) e não tiver data-src no HTML, preenche automaticamente
        if (!img.dataset.src && /^cams\d+$/.test(img.id)) {
            const camNum = img.id.replace("cams", "");
            img.dataset.src = "https://" + DOMINIO_CET + "/Cams/" + camNum + "/1.jpg";
        }

        const originalSrc = img.dataset.src;
        if (!originalSrc) return;

        const wrapper = img.closest('.img-wrapper');
        const icon = wrapper ? wrapper.querySelector('.img-fallback-icon') : null;

        const mostrarAviso = () => {
            if (icon) {
                icon.style.display = 'flex';
                icon.style.opacity = '1';
            }
        };
        const esconderAviso = () => {
            if (icon) {
                icon.style.display = 'none';
            }
        };

        esconderAviso();

        // Se a imagem falhar após já ter iniciado o carregamento, exibe o aviso
        img.addEventListener('error', () => {
            mostrarAviso();
        });

        const separador = originalSrc.includes('?') ? '&' : '?';
        const urlFinal = originalSrc + separador + 't=' + Date.now();

        const tempImg = new Image();
        let terminou = false;

        const timer = setTimeout(() => {
            if (terminou) return;
            terminou = true;
            tempImg.onload = tempImg.onerror = null;
            tempImg.src = PIXEL;
            mostrarAviso();
        }, TIMEOUT_MS);

        tempImg.onload = () => {
            if (terminou) return;
            terminou = true;
            clearTimeout(timer);
            img.src = urlFinal;
            img.classList.add('loaded');
            esconderAviso();
        };

        tempImg.onerror = () => {
            if (terminou) return;
            terminou = true;
            clearTimeout(timer);
            mostrarAviso();
        };

        tempImg.src = urlFinal;
    });
});

// --- 4. videos (hls e mp4) ---
function toggleVideoStatus(videoElement, isError) {
    const wrapper = videoElement.closest('.img-wrapper');
    const iconWrapper = wrapper ? wrapper.querySelector('.img-fallback-icon') : null;
    
    if (isError) {
        if (iconWrapper) {
            iconWrapper.style.display = 'flex';
            iconWrapper.style.opacity = '1';
        }
    } else {
        videoElement.classList.add('loaded');
        if (iconWrapper) {
            iconWrapper.style.display = 'none';
        }
    }
}

function setupHlsCamera(videoElement, videoSrc) {
    if (Hls.isSupported()) {
        var hls = new Hls();
        hls.loadSource(videoSrc);
        hls.attachMedia(videoElement);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            videoElement.play().catch(() => {});
            toggleVideoStatus(videoElement, false);
        });
        hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
                toggleVideoStatus(videoElement, true);
                hls.destroy();
                setTimeout(() => setupHlsCamera(videoElement, videoSrc), 10000);
            }
        });
    } else if (videoElement.canPlayType('application/x-mpegURL')) {
        videoElement.src = videoSrc;
        videoElement.addEventListener('loadedmetadata', () => {
            videoElement.play().catch(() => {});
            toggleVideoStatus(videoElement, false);
        });
        videoElement.addEventListener('error', () => toggleVideoStatus(videoElement, true));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const hlsCams = [
        { id: 'video1', url: 'https://34.104.32.249.nip.io/SP055-KM055/stream.m3u8' },
        { id: 'video2', url: 'https://34.104.32.249.nip.io/SP304-KM157/stream.m3u8' },
        { id: 'video3', url: 'https://34.104.32.249.nip.io/SP046-KM167/stream.m3u8' },
        { id: 'video4', url: 'https://34.104.32.249.nip.io/SP360-KM110/stream.m3u8' }
    ];
    hlsCams.forEach(c => {
        const el = document.getElementById(c.id);
        if (el) setupHlsCamera(el, c.url);
    });

    document.querySelectorAll('video.video-fallback').forEach(v => {
        if (v.id.startsWith('video')) return;
        v.addEventListener('loadeddata', () => toggleVideoStatus(v, false));
        v.addEventListener('playing', () => toggleVideoStatus(v, false));
        v.addEventListener('error', () => toggleVideoStatus(v, true));
        v.play().catch(() => {});
    });
});

// --- 5. lentidao cetp-sp (render api) ---
async function atualizarCardLentidao(attempts = 3) {
    const totalLentidao = document.getElementById('totalLentidao');
    const regioes = document.getElementById('regioes');
    const dataHora = document.getElementById('dataHora');
    if (!totalLentidao) return;

    try {
        const response = await fetch('https://transito-ao-vivo.onrender.com/transito', { cache: 'no-store' });
        if (!response.ok) throw new Error('Erro');
        const data = await response.json();
        totalLentidao.innerText = data.total + " km de lentidão total";
        regioes.innerHTML = `<li class="list-group-item">Zona Norte: ${data.regioes.norte} km</li>
                             <li class="list-group-item">Zona Oeste: ${data.regioes.oeste} km</li>
                             <li class="list-group-item">Zona Centro: ${data.regioes.centro} km</li>
                             <li class="list-group-item">Zona Leste: ${data.regioes.leste} km</li>
                             <li class="list-group-item">Zona Sul: ${data.regioes.sul} km</li>`;

        dataHora.innerText = "Atualização a cada 30 minutos";

    } catch (error) {
        if (attempts > 1) atualizarCardLentidao(attempts - 1);
        else totalLentidao.innerText = "Dados indisponíveis";
    }
}
document.addEventListener('DOMContentLoaded', () => {
    if(document.getElementById('totalLentidao')) {
        atualizarCardLentidao();
        setInterval(atualizarCardLentidao, 300000);
    }
});

// --- 6. feed de noticias (rss) ---
function gerarIniciais(nome) {
    if (!nome) return 'XX';

    const limpo = nome.replace(/[^a-zA-Z\s]/g, '').trim();

    const partes = limpo.split(' ').filter(Boolean);

    if (partes.length === 1) {
        return partes[0].substring(0, 2).toUpperCase();
    }

    return (partes[0][0] + partes[1][0]).toUpperCase();
}

async function carregarFeed(config) {
    const lista = document.getElementById(config.listaId);
    const loading = document.getElementById(config.loadingId);
    if (!lista || !loading) return;

    lista.innerHTML = '';
    loading.style.display = 'block';

    const iniciais = config.letras || 'FI';

    const svg = `
<svg xmlns='http://www.w3.org/2000/svg' width='400' height='200'>
<rect width='100%' height='100%' fill='#333'/>
<text x='50%' y='50%' font-size='40' fill='white' text-anchor='middle' dy='.3em'>
${iniciais}
</text>
</svg>
`;

    const placeholder = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8500);

        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(config.rss)}`, {
            signal: controller.signal,
            cache: 'no-store'
        });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error('Erro na rede');

        const data = await res.json();
        if (data.status !== 'ok') throw new Error('Erro na API');

        let itens = data.items.filter(i => i.title && i.link);

        if (config.filtroPaywall) {
            itens = itens.filter(i => {
                const t = i.title.toLowerCase();
                return !t.includes('prêmio') && !t.includes('exclusivo') && !t.includes('assinante') && !t.includes('mobilidade 202');
            });
        }

        let htmlItens = [];

        itens.slice(0, 6).forEach(item => {
            let thumb = placeholder;

            if (item.enclosure?.link && item.enclosure.type?.includes('image')) {
                thumb = item.enclosure.link;
            } else if (item.thumbnail) {
                thumb = item.thumbnail;
            } else if (item.description) {
                const m = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
                if (m) thumb = m[1];
            }

            if (thumb !== placeholder) {
                thumb = 'https://images.weserv.nl/?url=' + encodeURIComponent(thumb) + '&w=600&h=400&fit=cover';
            }

            const diff = Math.floor((Date.now() - new Date(item.pubDate || Date.now())) / 1000);
            const tempo = diff < 3600 ? Math.floor(Math.max(1, diff / 60)) + ' min atrás' :
                diff < 86400 ? Math.floor(diff / 3600) + 'h atrás' :
                    diff < 172800 ? 'ontem' : Math.floor(diff / 86400) + ' dias atrás';

            htmlItens.push(
                '<div class="col-sm-6 col-lg-4 mb-4">' +
                '<a href="' + item.link + '" target="_blank" rel="noopener" class="text-decoration-none text-dark">' +
                '<div class="card card-liftshadow border-light-subtle h-100">' +
                '<img alt="' + item.title.trim() + '" src="' + thumb + '" width="600" height="400" class="card-img-top img-fluid" loading="lazy" style="object-fit:cover; aspect-ratio: 3 / 2;" ' +
                'onerror="this.onerror=null; this.src=\'' + placeholder + '\'">' +
                '<div class="card-body d-flex flex-column">' +
                '<p class="card-title link-interno mb-2">' + item.title.trim() + '</p>' +
                '<p class="card-text mt-auto text-cerise small">' + config.nome + ' • ' + tempo + '</p>' +
                '</div>' +
                '</div>' +
                '</a>' +
                '</div>'
            );
        });

        lista.innerHTML = htmlItens.join('');

    } catch (error) {
        console.error("Erro no feed:", config.nome, error);
        lista.innerHTML = `<div class="col-12 text-center py-5 text-danger">${config.nome} indisponível no momento</div>`;
    } finally {
        loading.style.display = 'none';
    }
}

// --- 7. Feed - execucao das chamadas ---
document.addEventListener('DOMContentLoaded', () => {
    carregarFeed({
        listaId: 'lista1', 
        loadingId: 'loading1', 
        rss: 'https://pox.globo.com/rss/autoesporte/', 
        nome: 'AutoEsporte', 
        letras: 'AE'
    });

    carregarFeed({
        listaId: 'lista3', 
        loadingId: 'loading3', 
        rss: 'https://motor1.uol.com.br/rss/articles/all/', 
        nome: 'Motor1', 
        letras: 'MO'
    });

    carregarFeed({
        listaId: 'lista5', 
        loadingId: 'loading5', 
        rss: 'https://quatrorodas.abril.com.br/ultimas-noticias/rss/', 
        nome: 'Quatro Rodas', 
        letras: 'QR', 
    });
});

// --- 8. weather forecast ---
(async function () {
  const card = document.getElementById("weather-card");

  if (!card) return;

  const city = card.dataset.city;
  const lat = card.dataset.lat;
  const lon = card.dataset.lon;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&hourly=precipitation_probability&timezone=America%2FSao_Paulo`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const temp = data.current.temperature_2m;
    const code = data.current.weather_code;
    const rainChance = data.hourly.precipitation_probability[0];
    const condition = getCondition(code);

    document.getElementById("weather-city").innerHTML =
      `Previsão do tempo — ${city}`;

    document.getElementById("weather-temp").innerHTML =
      `<strong>Temperatura</strong>: ${temp} °C`;

    document.getElementById("weather-condition").innerHTML =
      `<strong>Condição</strong>: ${condition}`;

    document.getElementById("weather-rain").innerHTML =
      `<strong>Chance de chuva</strong>: ${rainChance}%`;

  } catch (e) {
    console.error("Erro ao carregar previsão do tempo", e);
  }

  function getCondition(code) {
    if (code === 0) return "Céu limpo";
    if ([1, 2].includes(code)) return "Parcialmente nublado";
    if (code === 3) return "Nublado";
    if ([45, 48].includes(code)) return "Nevoeiro";
    if (code >= 51 && code <= 67) return "Chuva fraca";
    if (code >= 80 && code <= 82) return "Pancadas de chuva";
    if (code >= 95) return "Tempestade";
    return "Condição indefinida";
  }
})();

// --- 9. share buttons ---
document.addEventListener('DOMContentLoaded', () => {

    const whatsappBtn = document.getElementById('shareWhatsapp');
    const genericBtn  = document.getElementById('shareGeneric');

    const url   = window.location.href;
    const title = document.title;

    // WhatsApp
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            const whatsappUrl =
                'https://wa.me/?text=' +
                encodeURIComponent(title + ' - ' + url);

            window.open(whatsappUrl, '_blank');
        });
    }

    // generic share
    if (genericBtn) {
        genericBtn.addEventListener('click', async () => {

            if (navigator.share) {
                try {
                    await navigator.share({
                        title: title,
                        url: url
                    });
                } catch (err) {
                }
            } else {
                await navigator.clipboard.writeText(url);

                const feedback = document.getElementById('shareFeedback');
                if (feedback) {
                    feedback.classList.remove('visually-hidden');
                    setTimeout(() => {
                        feedback.classList.add('visually-hidden');
                    }, 2500);
                }
            }
        });
    }

});

// --- 10. new cetsp cams II ---
(function () {
    const WORKER_URL = "/api/cetsp";
    const DOMINIO_CET = ["cameras", "cetsp", "com", "br"].join(".");

    const LIMITE_ATUAL_MS = 30 * 60 * 1000;
    const INTERVALO_STATUS_MS = 2 * 60 * 1000;

    const camsPresentes = Array.from(document.querySelectorAll('img[id^="cams"]'))
        .filter(img => /^cams\d+$/.test(img.id))
        .map(img => ({
            id: img.id,
            f: 1,
            max: 50
        }));

    if (camsPresentes.length === 0) return;

    function marcarForaDoAr(badge) {
        if (!badge) return;
        badge.className = "badge fw-normal bg-danger";
        badge.innerText = "C\u00e2mera fora do ar";
    }

    function formatarDataHora(data) {
        const dia = String(data.getDate()).padStart(2, "0");
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const ano = data.getFullYear();
        const hora = String(data.getHours()).padStart(2, "0");
        const min = String(data.getMinutes()).padStart(2, "0");
        return "Data da imagem: " + dia + "/" + mes + "/" + ano + " \u00e0s " + hora + ":" + min + " horas";
    }

    async function checarUmaCamera(c) {
        const badge = document.getElementById("status-" + c.id);
        if (!badge) return;

        const camNum = c.id.replace("cams", "");
        try {
            const res = await fetch(WORKER_URL + "?id=" + encodeURIComponent(camNum), {
                cache: "no-store"
            });
            if (!res.ok) {
                marcarForaDoAr(badge);
                return;
            }

            const data = await res.json();
            if (data.status !== "ok" || data.httpStatus === 404 || !data.lastModified) {
                marcarForaDoAr(badge);
                return;
            }

            const dataImg = new Date(data.lastModified);
            if (Number.isNaN(dataImg.getTime())) {
                marcarForaDoAr(badge);
                return;
            }

            const atrasoMs = Date.now() - dataImg.getTime();

            badge.innerText = formatarDataHora(dataImg);
            if (atrasoMs <= LIMITE_ATUAL_MS) {
                badge.className = "badge fw-normal bg-success";
            } else {
                badge.className = "badge fw-normal bg-warning text-dark";
            }
        } catch (e) {
            marcarForaDoAr(badge);
        }
    }

    function checarStatusCameras() {
        camsPresentes.forEach(c => {
            checarUmaCamera(c);
        });
    }

    function upd() {
        const ts = Date.now();
        camsPresentes.forEach(c => {
            const img = document.getElementById(c.id);
            if (!img) return;

            const camNum = c.id.replace("cams", "");
            const urlFrame = "https://" + DOMINIO_CET + "/Cams/" + camNum + "/" + c.f + ".jpg?" + ts;

            img.onerror = function () {
                if (c.f > 25 && c.max === 50) {
                    c.max = 25;
                    c.f = 1;
                    img.src = "https://" + DOMINIO_CET + "/Cams/" + camNum + "/1.jpg?" + Date.now();
                }
            };

            img.src = urlFrame;
            c.f = (c.f % c.max) + 1;
        });
    }

    upd();
    checarStatusCameras();
    setInterval(upd, 2000);
    setInterval(checarStatusCameras, INTERVALO_STATUS_MS);
})();

// --- 11. auto-refresh geral ---
setInterval(() => window.location.reload(), 300000);

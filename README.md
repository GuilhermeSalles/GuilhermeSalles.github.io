# Portfólio de Guilherme Baltazar

Site pessoal de Guilherme Baltazar, desenvolvedor backend Java.

No ar em [guilhermesalles.github.io](https://guilhermesalles.github.io/). Versão em inglês: [guilhermesalles.github.io/?lang=en](https://guilhermesalles.github.io/?lang=en).

## Como é feito

HTML, CSS e JavaScript, sem etapa de build. A única biblioteca é o [GSAP](https://gsap.com/) com ScrollTrigger, que anima a maquete 3D da seção "Como eu monto um backend". Ela vem de CDN com versão fixa e hash de integridade.

```
index.html            página única, com o texto em português
assets/css/style.css  estilos; as cores e medidas ficam no :root
assets/js/main.js     idioma, menu do celular, copiar comandos e maquete
assets/img/           fotos e telas em WebP, mais a imagem de compartilhamento
projects/             cópias de sites de clientes
```

## Regras para manter

- **Idioma:** o texto em português fica no HTML e o inglês no atributo `data-en` do mesmo elemento. Para atributos, use `data-en-aria-label`, `data-en-alt` ou `data-en-content`. O elemento com `data-en` só pode ter texto dentro.
- **Imagens:** WebP em 640 e 1200 px de largura, com `srcset`.
- **Segurança:** a política no `<meta http-equiv="Content-Security-Policy">` bloqueia tudo que não estiver listado. Uma fonte, script ou imagem de outro endereço precisa entrar ali.
- **Movimento:** sem JavaScript, com movimento reduzido ou sem o GSAP, a maquete aparece pronta e as etapas viram lista.

## Rodar na sua máquina

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`.

## Publicação

GitHub Pages, a partir da branch `master`.

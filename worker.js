import { assets } from './assets.js';

const destinations = {
  '/book': 'https://www.swiggy.com/restaurants/hyderabad/sainikpuri/koi-co-914270/dineout',
  '/directions': 'https://www.google.com/maps/place/Koi+and+Co+sainikpuri/data=!4m2!3m1!1s0x3bcb9b7d4f7dd733:0x83d50aea3a5f9618',
  '/menu': 'https://menu.joinsummer.app/?type=dine_in&qr_code=p6Ba5k3cFirjD4Jnw0m4kDOl5Z8Mmg1SMhHDDTPSYRQV5v0RX2DOBDrHaev1Z%2F0a6zQ81Jta7QIOBo%2BIT8wecEU8MvegKuEzOGy6xnTzbgs%3D'
};

const pages = { '/': '/index.html', '/walkthrough': '/walkthrough.html', '/walkthrough/': '/walkthrough.html' };

const dishes = [
  { name: 'Crispy Lotus Stem', category: 'Starter', group: 'veg' },
  { name: 'Chilli Prawns', category: 'Starter', group: 'nonveg' },
  { name: 'Paneer Tikka', category: 'Starter', group: 'veg' },
  { name: 'Chicken Tikka', category: 'Starter', group: 'nonveg' },
  { name: 'Green Thai Curry', category: 'Main', group: 'veg' },
  { name: 'Butter Chicken', category: 'Main', group: 'nonveg' }
];

const defaults = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; object-src 'none'; base-uri 'none'"
};

export default {
  fetch(request) {
    const { pathname } = new URL(request.url);
    const head = request.method === 'HEAD';
    if (request.method !== 'GET' && !head) {
      return new Response('Method not allowed', { status: 405, headers: { ...defaults, Allow: 'GET, HEAD' } });
    }
    if (Object.hasOwn(destinations, pathname)) {
      return new Response(null, { status: 302, headers: { ...defaults, Location: destinations[pathname], 'Cache-Control': 'no-store' } });
    }
    if (pathname === '/api/menu') {
      return new Response(head ? null : JSON.stringify({
        dishes,
        source: 'https://www.zomato.com/hyderabad/koi-co-bar-and-kitchen-sainikpuri-secunderabad/order'
      }), { headers: { ...defaults, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    }
    const key = Object.hasOwn(pages, pathname) ? pages[pathname] : pathname;
    if (!Object.hasOwn(assets, key)) {
      return new Response(head ? null : 'Page not found', { status: 404, headers: { ...defaults, 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    const asset = assets[key];
    const headers = {
      ...defaults,
      'Content-Type': asset.type,
      'Cache-Control': 'public, max-age=300',
      ETag: asset.etag
    };
    if (key === '/walkthrough.html') {
      headers['Content-Security-Policy'] += '; frame-src https://www.youtube-nocookie.com';
    }
    if (request.headers.get('If-None-Match') === asset.etag) return new Response(null, { status: 304, headers });
    const body = asset.binary ? () => Uint8Array.from(atob(asset.body), character => character.charCodeAt(0)) : () => asset.body;
    return new Response(head ? null : body(), { headers });
  }
};

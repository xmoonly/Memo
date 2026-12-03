/* === HIGH-FIDELITY ANIME/REALISTIC JELLYFISH SVG RENDERER === */
const JellyfishRenderer={
  create(species, customScale){
    try {
      const sp = typeof species === 'string' ? SPECIES.find(s=>s.id===species) : species;
      if(!sp) return document.createElement('div');
      
      const relScale = (sp.scale || 1.0) * (customScale || 1.0);
      const baseDim = 85;
      const finalW = Math.floor(baseDim * relScale);
      const finalH = Math.floor(baseDim * relScale);
      
      const colors = { 1: '#7ab8f0', 2: '#5cb85c', 3: '#a754f1', 4: '#f0ad4e', 5: '#f06070' };
      const clr = colors[sp.rarity] || '#7ab8f0';

      const wrap = document.createElement('div');
      wrap.className = 'jf-simple-shape';
      wrap.style.setProperty('--halo-color', clr);
      
      const wq = GameState.state ? GameState.state.waterQuality : 1;
      const pulseDur = Math.max(1.2, (2.8 - wq * 0.25)).toFixed(2);
      wrap.style.setProperty('--pulse-dur', `${pulseDur}s`);
      
      wrap.style.width = finalW + 'px';
      wrap.style.height = finalH + 'px';
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.justifyContent = 'center';
      
      const uid = 'grad_' + sp.id + '_' + Math.random().toString(36).substr(2, 5);
      let svgContent = `<svg viewBox="0 0 100 110" width="${finalW}" height="${finalH}" style="overflow:visible;">`;
      
      if (sp.id === 'moon_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="35%" r="50%">
              <stop offset="0%" stop-color="rgba(240, 250, 255, 0.95)" />
              <stop offset="70%" stop-color="rgba(160, 220, 255, 0.4)" />
              <stop offset="100%" stop-color="rgba(120, 190, 255, 0.15)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="35" rx="36" ry="24" fill="url(#${uid})" stroke="rgba(255,255,255,0.7)" stroke-width="1.2"/>
          <circle cx="40" cy="32" r="5" fill="none" stroke="rgba(160,220,255,0.85)" stroke-width="2"/>
          <circle cx="60" cy="32" r="5" fill="none" stroke="rgba(160,220,255,0.85)" stroke-width="2"/>
          <circle cx="50" cy="24" r="5" fill="none" stroke="rgba(160,220,255,0.85)" stroke-width="2"/>
          <circle cx="50" cy="40" r="5" fill="none" stroke="rgba(160,220,255,0.85)" stroke-width="2"/>
          <path d="M20,48 Q22,75 25,95 M30,53 Q33,80 32,98 M40,56 Q41,80 43,102 M50,57 Q50,82 52,105 M60,56 Q59,80 57,102 M70,53 Q67,80 68,98 M80,48 Q78,75 75,95" fill="none" stroke="rgba(200,235,255,0.6)" stroke-width="1" />
        `;
      } else if (sp.id === 'lions_mane') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="30%" r="55%">
              <stop offset="0%" stop-color="rgba(255, 110, 50, 0.95)" />
              <stop offset="65%" stop-color="rgba(190, 50, 20, 0.6)" />
              <stop offset="100%" stop-color="rgba(120, 20, 10, 0.2)" />
            </radialGradient>
          </defs>
          <path d="M14,42 C14,12 86,12 86,42 C70,50 30,50 14,42 Z" fill="url(#${uid})" stroke="rgba(255, 160, 100, 0.8)" stroke-width="1.5"/>
          <path d="M22,46 Q20,75 25,108 M28,47 Q30,80 29,110 M34,48 Q32,82 37,112 M40,49 Q42,85 41,114 M46,49 Q48,85 47,115 M52,49 Q50,85 54,115 M58,49 Q56,85 59,114 M64,48 Q67,82 63,112 M70,47 Q68,80 71,110 M76,46 Q78,75 74,108" fill="none" stroke="rgba(255, 130, 60, 0.8)" stroke-width="1.8" />
          <path d="M25,48 Q32,78 30,105 M42,49 Q45,80 43,108 M56,49 Q53,80 57,108 M72,48 Q66,78 68,105" fill="none" stroke="rgba(255, 220, 120, 0.7)" stroke-width="1" />
        `;
      } else if (sp.id === 'compass_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stop-color="rgba(250, 240, 220, 0.95)" />
              <stop offset="100%" stop-color="rgba(210, 180, 140, 0.4)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="38" rx="34" ry="22" fill="url(#${uid})" stroke="rgba(210, 180, 140, 0.8)" stroke-width="1.2"/>
          <path d="M50,16 L50,38 M50,16 L28,34 M50,16 L72,34 M50,16 L38,36 M50,16 L62,36 L50,16 L20,38 M50,16 L80,38" fill="none" stroke="rgba(140, 85, 45, 0.65)" stroke-width="1.8" />
          <path d="M38,48 Q44,75 40,102 M50,48 Q53,80 50,105 M62,48 Q56,75 60,102" fill="none" stroke="rgba(190, 150, 110, 0.85)" stroke-width="2.5" />
          <path d="M22,46 Q24,75 26,100 M78,46 Q76,75 74,100" fill="none" stroke="rgba(160, 120, 80, 0.6)" stroke-width="1.2" />
        `;
      } else if (sp.id === 'blue_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="30%" r="55%">
              <stop offset="0%" stop-color="rgba(120, 200, 255, 0.95)" />
              <stop offset="70%" stop-color="rgba(40, 120, 230, 0.8)" />
              <stop offset="100%" stop-color="rgba(20, 70, 160, 0.3)" />
            </radialGradient>
          </defs>
          <path d="M18,38 C18,14 82,14 82,38 C68,44 32,44 18,38 Z" fill="url(#${uid})" stroke="rgba(140, 220, 255, 0.8)" stroke-width="1.5"/>
          <path d="M32,42 C32,65 38,85 35,102 M44,43 C48,68 46,88 49,105 M56,43 C52,68 54,88 51,105 M68,42 C68,65 62,85 65,102" fill="none" stroke="rgba(70, 150, 240, 0.9)" stroke-width="4" stroke-linecap="round" />
        `;
      } else if (sp.id === 'barrel_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stop-color="rgba(240, 245, 255, 0.92)" />
              <stop offset="80%" stop-color="rgba(170, 190, 240, 0.5)" />
              <stop offset="100%" stop-color="rgba(110, 90, 190, 0.3)" />
            </radialGradient>
          </defs>
          <path d="M16,42 C16,10 84,10 84,42 C68,46 32,46 16,42 Z" fill="url(#${uid})" stroke="rgba(150, 170, 240, 0.7)" stroke-width="1.5"/>
          <ellipse cx="50" cy="42" rx="34" ry="4" fill="rgba(120, 70, 210, 0.7)" />
          <path d="M38,46 Q44,70 36,98 M50,46 Q50,75 51,102 M62,46 Q56,70 64,98" fill="none" stroke="rgba(160, 180, 240, 0.85)" stroke-width="5" stroke-linecap="round" />
        `;
      } else if (sp.id === 'nomura_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="30%" r="55%">
              <stop offset="0%" stop-color="rgba(225, 165, 155, 0.95)" />
              <stop offset="70%" stop-color="rgba(165, 95, 95, 0.7)" />
              <stop offset="100%" stop-color="rgba(100, 45, 45, 0.3)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="36" rx="38" ry="26" fill="url(#${uid})" stroke="rgba(235,180,170,0.8)" stroke-width="1.5"/>
          <path d="M24,48 C30,68 38,88 34,105 M36,50 C42,72 44,90 47,108 M50,50 C50,72 50,90 51,108 M64,50 C58,72 56,90 53,108 M76,48 C70,68 62,88 66,105" fill="none" stroke="rgba(145, 75, 75, 0.85)" stroke-width="3.5" stroke-linecap="round" />
        `;
      } else if (sp.id === 'cannonball_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stop-color="rgba(245, 230, 210, 0.95)" />
              <stop offset="85%" stop-color="rgba(195, 160, 130, 0.6)" />
              <stop offset="100%" stop-color="rgba(120, 80, 50, 0.3)" />
            </radialGradient>
          </defs>
          <path d="M22,46 C22,18 78,18 78,46 C62,49 38,49 22,46 Z" fill="url(#${uid})" stroke="rgba(180,140,100,0.6)" stroke-width="1.2"/>
          <path d="M22,46 Q50,52 78,46 Q50,47 22,46 Z" fill="rgba(110, 60, 30, 0.9)" />
          <path d="M40,50 C42,62 38,68 40,76 M50,50 C50,64 51,68 50,77 M60,50 C58,62 62,68 60,76" fill="none" stroke="rgba(165, 125, 95, 0.9)" stroke-width="4" stroke-linecap="round"/>
        `;
      } else if (sp.id === 'pacific_nettle') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="30%" r="50%">
              <stop offset="0%" stop-color="rgba(255, 180, 80, 0.95)" />
              <stop offset="70%" stop-color="rgba(210, 110, 30, 0.7)" />
              <stop offset="100%" stop-color="rgba(140, 50, 10, 0.25)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="36" rx="34" ry="22" fill="url(#${uid})" stroke="rgba(255, 180, 80, 0.8)" stroke-width="1.5"/>
          <path d="M50,14 L28,42 M50,14 L72,42 M50,14 L38,44 M50,14 L62,44 M50,14 L50,44" fill="none" stroke="rgba(200, 60, 30, 0.6)" stroke-width="1.5" />
          <path d="M28,46 C25,75 22,98 20,108 M38,48 C40,78 34,98 38,110 M50,48 C46,78 52,98 50,110 M62,48 C58,78 64,98 62,110 M72,46 C75,75 78,98 80,108" fill="none" stroke="rgba(180, 50, 20, 0.75)" stroke-width="1.2" />
        `;
      } else if (sp.id === 'purple_striped') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="35%" r="50%">
              <stop offset="0%" stop-color="rgba(245, 245, 255, 0.95)" />
              <stop offset="100%" stop-color="rgba(210, 210, 240, 0.4)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="38" rx="34" ry="23" fill="url(#${uid})" stroke="rgba(210, 210, 240, 0.8)" stroke-width="1.2"/>
          <path d="M50,15 L22,44 M50,15 L78,44 M50,15 L32,46 M50,15 L68,46 M50,15 L42,47 M50,15 L58,47" fill="none" stroke="rgba(150, 70, 220, 0.8)" stroke-width="2" />
          <path d="M30,48 C32,75 35,98 32,108 M44,50 C46,78 45,98 47,110 M56,50 C54,78 55,98 53,110 M70,48 C68,75 65,98 68,108" fill="none" stroke="rgba(160, 90, 230, 0.7)" stroke-width="1.2" />
        `;
      } else if (sp.id === 'fried_egg') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stop-color="rgba(255, 255, 255, 0.95)" />
              <stop offset="100%" stop-color="rgba(210, 225, 245, 0.4)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="40" rx="36" ry="21" fill="url(#${uid})" stroke="rgba(255,255,255,0.7)" stroke-width="1.2"/>
          <circle cx="50" cy="37" r="14" fill="rgba(255, 185, 20, 0.95)" stroke="rgba(255,210,70,0.8)" stroke-width="1.2"/>
          <path d="M32,48 Q33,68 35,82 M41,53 Q42,70 41,85 M50,54 Q51,72 51,88 M59,53 Q58,70 59,85 M68,48 Q67,68 65,82" fill="none" stroke="rgba(170, 90, 220, 0.75)" stroke-width="2" />
        `;
      } else if (sp.id === 'box_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stop-color="rgba(210, 245, 255, 0.6)" />
              <stop offset="100%" stop-color="rgba(110, 190, 240, 0.2)" />
            </radialGradient>
          </defs>
          <rect x="25" y="22" width="50" height="32" rx="8" ry="8" fill="url(#${uid})" stroke="rgba(180, 230, 255, 0.7)" stroke-width="1.5"/>
          <circle cx="40" cy="32" r="2" fill="#fff"/><circle cx="40" cy="32" r="0.8" fill="#000"/>
          <circle cx="60" cy="32" r="2" fill="#fff"/><circle cx="60" cy="32" r="0.8" fill="#000"/>
          <path d="M30,54 C26,75 22,95 20,105 M34,54 C31,75 28,95 26,105 M66,54 C69,75 72,95 74,105 M70,54 C74,75 78,95 80,105" fill="none" stroke="rgba(160, 220, 255, 0.75)" stroke-width="1.2" />
        `;
      } else if (sp.id === 'atolla') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stop-color="rgba(210, 35, 50, 0.98)" />
              <stop offset="100%" stop-color="rgba(90, 15, 25, 0.6)" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="38" r="30" fill="url(#${uid})" stroke="rgba(230,60,70,0.8)" stroke-width="1.2"/>
          <circle cx="50" cy="38" r="16" fill="none" stroke="rgba(80, 180, 255, 0.95)" stroke-width="3">
            <animate attributeName="stroke" values="rgba(80,180,255,0.95);rgba(0,100,255,0.3);rgba(80,180,255,0.95)" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <path d="M26,56 L20,95 M38,64 L32,98 M50,65 L50,100 M62,64 L68,98 M74,56 L80,95" fill="none" stroke="rgba(170, 30, 40, 0.85)" stroke-width="1.5" />
        `;
      } else if (sp.id === 'immortal_jelly') {
        svgContent += `
          <defs>
            <radialGradient id="${uid}" cx="50%" cy="30%" r="50%">
              <stop offset="0%" stop-color="rgba(245, 250, 255, 0.8)" />
              <stop offset="100%" stop-color="rgba(210, 230, 250, 0.25)" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="36" rx="28" ry="22" fill="url(#${uid})" stroke="rgba(255,255,255,0.8)" stroke-width="1.5"/>
          <circle cx="50" cy="36" r="10" fill="rgba(255, 40, 20, 0.95)" stroke="rgba(255, 140, 100, 0.9)" stroke-width="1.2">
            <animate attributeName="fill" values="rgba(255,40,20,0.95);rgba(255,110,90,0.8);rgba(255,40,20,0.95)" dur="1.2s" repeatCount="indefinite"/>
          </circle>
          <path d="M25,44 L20,88 M29,47 L26,90 M34,49 L32,92 M39,50 L38,93 M44,51 L44,94 M50,51 L50,94 M56,51 L56,94 M61,50 L62,93 M66,49 L68,92 M71,47 L74,90 M75,44 L80,88" fill="none" stroke="rgba(255, 100, 70, 0.75)" stroke-width="0.8" />
        `;
      }
      
      svgContent += `</svg>`;
      wrap.innerHTML = svgContent;
      return wrap;
    } catch(err) {
      console.error("Renderer error:", err);
      const fb = document.createElement('div');
      fb.innerText = '🪼';
      return fb;
    }
  }
};
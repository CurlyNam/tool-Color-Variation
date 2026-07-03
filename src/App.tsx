import React, { useState, useEffect } from 'react';
import { 
  Upload, Palette, Wand2, RefreshCw, Eye, Download, 
  Lock, ShieldCheck, Layers, Camera, Contrast, 
  Fingerprint, Sparkles, CheckCircle2, Zap, 
  Droplets, ClipboardPaste, Shield, Maximize2, 
  MousePointer2, Sun, Moon, Cloud, Wind,
  Pipette, Paintbrush, Layout, Blend, ThermometerSnowflake, ThermometerSun, Dices, Key
} from 'lucide-react';

const IMAGE_MODEL = "gemini-2.5-flash-image-preview";

const MASTER_PALETTE_PROMPT = (themeName, primaryColors, mood, tone) => {
  let toneInstruction = "";
  if (tone === 'cool') {
    toneInstruction = "CRITICAL: Adjust the entire color balance to a COOL TONE. Emphasize blues, cyans, and cool purples. Use crisp, icy highlights.";
  } else if (tone === 'warm') {
    toneInstruction = "CRITICAL: Adjust the entire color balance to a WARM TONE. Emphasize reds, oranges, and golden yellows. Use soft, sun-kissed highlights.";
  } else if (tone === 'random') {
    toneInstruction = "CRITICAL: Apply a RANDOM and experimental color balance shift that creates a unique, artistic atmosphere.";
  }

  return `
STRICT INSTRUCTION (ABSOLUTE & UNBREAKABLE): 
1. PIXEL-PERFECT GEOMETRY LOCK: Do NOT alter the structural silhouette, geometry, proportions, or lines of the character and the outfit. 
   - Every single fold, wrinkle, button, and seam must remain in its EXACT original location.
2. NO PATTERNS OR EMBROIDERY (CRITICAL): 
   - Do NOT add any new patterns, textures, or ornate embroidery.
   - Only apply smooth, clean color fills and gradients.
3. COLOR COMBINATION: 
   - Apply the following color palette: ${primaryColors}.
   - ${toneInstruction}
4. MATERIAL RENDERING: 
   - Respect original material properties (leather, silk, metal) but update the color.
   - Lighting and shadows must follow the original source image's light map.
5. MOOD: ${mood}.

OBJECTIVE: PURE COLOR RE-DESIGN WITH ZERO STRUCTURAL OR PATTERNED CHANGE.
`;
};

// 각 테마별 실제 색상 Hex 값을 내장했습니다.
const COLOR_HARMONY_THEMES = [
  { id: 'ch1', name: '01. 미드나잇 골드 (Midnight Gold)', colors: 'Deep Navy, Rich Gold, Charcoal', mood: '차분한 남색 바탕에 화려한 금색 포인트가 가미된 고급스러운 왕실 배색입니다.', previewColors: ['#0B132B', '#D4AF37', '#222831'] },
  { id: 'ch2', name: '02. 샌드 스톰 (Sand Storm)', colors: 'Beige, Terracotta, Burnt Orange', mood: '사막의 모래와 태양의 열기를 담은 따뜻하고 건조한 톤온톤 배색입니다.', previewColors: ['#E6CCB2', '#B07D62', '#9C6644'] },
  { id: 'ch3', name: '03. 사이버 네온 (Cyber Neon)', colors: 'Electric Blue, Magenta, Black', mood: '강렬한 블랙 베이스에 형광빛 파랑과 마젠타가 대비되는 미래지향적 감각입니다.', previewColors: ['#00F5D4', '#7B2CBF', '#000000'] },
  { id: 'ch4', name: '04. 포레스트 쉐도우 (Forest Shadow)', colors: 'Deep Moss Green, Dark Wood, Sage', mood: '깊은 숲의 이끼와 나무껍질을 닮은 안정감 있는 자연의 녹색조 배색입니다.', previewColors: ['#1A3A2B', '#4A3728', '#606C38'] },
  { id: 'ch5', name: '05. 프로스트 화이트 (Frost White)', colors: 'Ice Blue, Pearl White, Silver', mood: '차가운 얼음과 눈의 질감을 담은 깨끗하고 투명한 무채색 계열의 조화입니다.', previewColors: ['#E0F2FE', '#F8FAFC', '#94A3B8'] },
  { id: 'ch6', name: '06. 볼케이노 애쉬 (Volcano Ash)', colors: 'Obsidian Black, Crimson, Slate Gray', mood: '검은 화산석과 흐르는 용암의 대비를 형상화한 강렬하고 묵직한 배색입니다.', previewColors: ['#111111', '#991B1B', '#475569'] },
  { id: 'ch7', name: '07. 라벤더 드림 (Lavender Dream)', colors: 'Soft Violet, Lilac, Cream White', mood: '은은한 보랏빛과 크림색이 어우러진 신비롭고 우아한 느낌의 팔레트입니다.', previewColors: ['#DDD6FE', '#C084FC', '#FFFBEB'] },
  { id: 'ch8', name: '08. 오션 딥 (Ocean Deep)', colors: 'Teal, Aquamarine, Deep Sea Blue', mood: '수심에 따른 바다의 다채로운 푸른색을 레이어드한 시원하고 깊이 있는 배색입니다.', previewColors: ['#0D9488', '#38BDF8', '#1E3A8A'] },
  { id: 'ch9', name: '09. 선셋 글로우 (Sunset Glow)', colors: 'Coral, Peach, Golden Yellow', mood: '해질녘 노을의 따스함을 담은 부드러운 오렌지-핑크 계열의 그라데이션입니다.', previewColors: ['#FB7185', '#FDBA74', '#FBBF24'] },
  { id: 'ch10', name: '10. 앤티크 브론즈 (Antique Bronze)', colors: 'Copper, Dark Chocolate, Tan', mood: '오래된 금속과 가죽의 질감을 강조한 클래식하고 중후한 갈색조 배색입니다.', previewColors: ['#B45309', '#451A03', '#78350F'] },
  { id: 'ch11', name: '11. 미스티 그레이 (Misty Gray)', colors: 'Fog Gray, Anthracite, Pale Blue', mood: '안개 낀 새벽처럼 차분하고 정적인 무채색 중심의 미니멀 배색입니다.', previewColors: ['#94A3B8', '#334155', '#CBD5E1'] },
  { id: 'ch12', name: '12. 로얄 에메랄드 (Royal Emerald)', colors: 'Emerald Green, Ivory, Bronze', mood: '보석 같은 초록색과 상아색이 조화를 이룬 기품 있고 선명한 배색입니다.', previewColors: ['#065F46', '#FFFFF0', '#92400E'] },
  { id: 'ch13', name: '13. 루비 와인 (Ruby Wine)', colors: 'Deep Burgundy, Rose Gold, Ebony', mood: '진한 와인빛과 로즈 골드가 결합된 치명적이고 화려한 색감입니다.', previewColors: ['#4C0519', '#FDA4AF', '#030712'] },
  { id: 'ch14', name: '14. 스카이 하이 (Sky High)', colors: 'Sky Blue, Cloud White, Pale Yellow', mood: '맑은 하늘과 구름의 경쾌함을 담은 밝고 화사한 파스텔톤 조화입니다.', previewColors: ['#7DD3FC', '#FFFFFF', '#FEF08A'] },
  { id: 'ch15', name: '15. 어반 테크 (Urban Tech)', colors: 'Cool Gray, White, Safety Orange', mood: '세련된 회색과 흰색 배경에 강렬한 오렌지 포인트를 준 기능주의적 배색입니다.', previewColors: ['#64748B', '#FFFFFF', '#EA580C'] },
  { id: 'ch16', name: '16. 제이드 엠퍼러 (Jade Emperor)', colors: 'Pale Jade, Mint, White Gold', mood: '영롱한 비취색과 민트색이 어우러진 동양적인 청량감의 팔레트입니다.', previewColors: ['#A7F3D0', '#6EE7B7', '#FEF3C7'] },
  { id: 'ch17', name: '17. 블레이징 썬 (Blazing Sun)', colors: 'Amber, Mustard, Deep Red', mood: '타오르는 불꽃의 에너지를 담은 황금색과 붉은색의 역동적인 조합입니다.', previewColors: ['#F59E0B', '#CA8A04', '#991B1B'] },
  { id: 'ch18', name: '18. 문라이트 실버 (Moonlight Silver)', colors: 'Steel Blue, Silver, Indigo', mood: '달빛이 비치는 밤의 차가운 은색과 감청색이 만드는 고요한 조화입니다.', previewColors: ['#4682B4', '#E2E8F0', '#312E81'] },
  { id: 'ch19', name: '19. 오키드 가든 (Orchid Garden)', colors: 'Plum, Pink, Olive Green', mood: '난초꽃의 보라색과 잎의 초록색이 어우러진 이색적이고 감각적인 색채입니다.', previewColors: ['#86198F', '#F472B6', '#3F6212'] },
  { id: 'ch20', name: '20. 제트 블랙 (Jet Black)', colors: 'Pure Black, Matte Gray, Chrome', mood: '오직 블랙의 질감 차이(유광/무광)로만 승부하는 극도의 시크한 모노톤 배색입니다.', previewColors: ['#050505', '#404040', '#D4D4D4'] }
];

const App = () => {
  const [apiKey, setApiKey] = useState("");
  const [originalImage, setOriginalImage] = useState(null);
  const [base64Image, setBase64Image] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState(COLOR_HARMONY_THEMES[0]);
  const [toneFilter, setToneFilter] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  function processFile(file) {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result);
        setBase64Image(reader.result.split(',')[1]);
        setError(null);
      };
      reader.readAsDataURL(file);
    } else if (file) {
      setError("이미지 파일만 업로드 가능합니다.");
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  };

  useEffect(() => {
    const handlePaste = (event) => {
      const items = (event.clipboardData || event.originalEvent.clipboardData).items;
      for (const item of items) {
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          processFile(file);
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const executeColorRender = async (selectedTone = toneFilter) => {
    if (!apiKey) {
      setError("오른쪽 상단에 Gemini API Key를 입력해주세요.");
      return;
    }
    if (!base64Image) {
      setError("이미지를 먼저 업로드하거나 Ctrl+V로 붙여넣어 주세요.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    const fullPrompt = MASTER_PALETTE_PROMPT(
      selectedTheme.name, 
      selectedTheme.colors,
      selectedTheme.mood,
      selectedTone
    );

    const payload = {
      contents: [{
        role: "user",
        parts: [
          { text: fullPrompt },
          { inlineData: { mimeType: "image/png", data: base64Image } }
        ]
      }],
      generationConfig: { responseModalities: ["IMAGE"] }
    };

    let retries = 0;
    const maxRetries = 5;

    const callApi = async (delay = 1000) => {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }
        );

        if (!response.ok) throw new Error("엔진 응답 실패 (API 키를 확인해주세요)");
        const result = await response.json();
        const base64 = result.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
        
        if (base64) {
          setGeneratedImage(`data:image/png;base64,${base64}`);
        } else {
          throw new Error("결과 이미지를 생성하지 못했습니다.");
        }
      } catch (err) {
        if (retries < maxRetries) {
          retries++;
          await new Promise(resolve => setTimeout(resolve, delay));
          return callApi(delay * 2);
        }
        setError("렌더링 실패: " + err.message);
      } finally {
        setIsGenerating(false);
      }
    };

    callApi();
  }

  const applyToneAndRender = (tone) => {
    setToneFilter(tone);
    executeColorRender(tone);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-4 md:p-8 font-sans selection:bg-indigo-500/30 font-bold overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 border-b border-neutral-800 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-center md:justify-start gap-4">
              <div className="bg-gradient-to-br from-indigo-500 to-violet-800 p-3 rounded-2xl shadow-2xl ring-1 ring-white/20">
                <Paintbrush className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                  Color Studio v1.30.0
                </h1>
                <p className="text-indigo-400 font-bold text-xs uppercase tracking-widest mt-1 tracking-[0.2em]">Artist Balance Edition</p>
              </div>
            </div>
            <p className="text-neutral-400 text-sm max-w-xl leading-relaxed font-medium mx-auto md:mx-0">
              <strong>작가님,</strong> 원본 디자인의 형태를 완벽하게 고정한 채 순수 배색 조합만 탐색합니다. 
              우측 상단에 API 키를 입력한 후 사용해 주세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl shadow-inner">
              <Key className="w-3.5 h-3.5 text-indigo-400" />
              <input 
                type="password" 
                placeholder="Gemini API Key 입력"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-transparent text-xs text-white placeholder-neutral-600 focus:outline-none w-44 font-medium"
              />
            </div>
            <span className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-[10px] text-indigo-400 font-black uppercase tracking-widest flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" /> Shape Frozen
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-8">
            {/* Upload Section */}
            <section className="bg-neutral-900/50 p-6 rounded-[2.5rem] border border-neutral-800 shadow-2xl backdrop-blur-xl">
              <h2 className="text-xs font-black mb-5 flex items-center gap-2 text-neutral-400 uppercase tracking-[0.25em]">
                <Layers className="w-4 h-4 text-indigo-500" />
                Original Blueprint
              </h2>
              <div 
                className={`group relative border-2 border-dashed rounded-3xl p-4 transition-all text-center cursor-default overflow-hidden ${
                  isDragging ? 'border-indigo-500 bg-indigo-500/10' : 
                  originalImage ? 'border-neutral-700 bg-black/20' : 'border-neutral-800'
                }`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); processFile(e.dataTransfer.files[0]); }}
              >
                {originalImage ? (
                  <div className="relative">
                    <img src={originalImage} alt="Source" className="max-h-80 mx-auto rounded-2xl shadow-lg transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all duration-500 rounded-2xl backdrop-blur-sm">
                      <p className="text-white text-[10px] font-black uppercase tracking-widest bg-indigo-600 px-3 py-1.5 rounded-lg">작가님 디자인 고정됨</p>
                      <p className="text-white text-[8px] mt-2 opacity-60">Paste (Ctrl+V) to Change</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-24 text-neutral-700">
                    <ClipboardPaste className="w-12 h-12 mx-auto mb-4 opacity-10 animate-pulse" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">Paste (Ctrl+V) or Drag Image</p>
                  </div>
                )}
                <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
            </section>

            {/* Harmony Selector */}
            <section className="bg-neutral-900/50 p-6 rounded-[2.5rem] border border-neutral-800 shadow-2xl backdrop-blur-xl">
              <h2 className="text-xs font-black mb-5 flex items-center gap-2 text-indigo-400 uppercase tracking-[0.25em]">
                <Palette className="w-4 h-4" />
                배색 팔레트 (20)
              </h2>
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-3 custom-scrollbar">
                {COLOR_HARMONY_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all relative group ${
                      selectedTheme.id === theme.id 
                      ? 'border-indigo-500 bg-indigo-500/10 text-white shadow-lg' 
                      : 'border-neutral-800 hover:bg-neutral-800/50 text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    <div className="text-[13px] tracking-tight mb-2 flex items-center gap-2 font-black">
                       {selectedTheme.id === theme.id && <CheckCircle2 className="w-3 h-3 text-indigo-400" />}
                       {theme.name}
                    </div>
                    
                    {/* 실시간 고유 테마 컬러바 렌더링 엔진 */}
                    <div className="flex gap-1 mb-1">
                      {theme.previewColors.map((color, i) => (
                        <div key={i} className="h-1.5 flex-grow rounded-full bg-neutral-800/80 overflow-hidden">
                          <div className="h-full transition-all duration-300" style={{ backgroundColor: color }}></div>
                        </div>
                      ))}
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => executeColorRender(toneFilter)}
                disabled={isGenerating || !originalImage}
                className={`w-full mt-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-2xl uppercase tracking-[0.3em] text-xs ${
                  isGenerating || !originalImage
                  ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white active:scale-[0.98] ring-1 ring-white/20'
                }`}
              >
                {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                {isGenerating ? 'Rendering...' : 'Execute Color Render'}
              </button>
              
              {error && <div className="mt-4 p-4 bg-red-900/20 border border-red-800/40 rounded-2xl text-red-400 text-[10px] text-center">{error}</div>}
            </section>
          </div>

          {/* Canvas Panel */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-neutral-900/40 p-8 rounded-[3.5rem] border border-neutral-800 min-h-[900px] flex flex-col shadow-2xl backdrop-blur-2xl relative">
              <div className="flex justify-between items-center mb-10 relative z-10 px-2">
                <h2 className="text-2xl font-black flex items-center gap-4 text-white tracking-tighter uppercase italic">
                  <Layout className="w-7 h-7 text-indigo-500" />
                  Artist Work Canvas
                </h2>
                {generatedImage && (
                  <button 
                    className="px-6 py-3 bg-neutral-800 hover:bg-white hover:text-black rounded-2xl text-neutral-300 transition-all border border-neutral-700 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = generatedImage;
                      link.download = `artist_work_${selectedTheme.id}.png`;
                      link.click();
                    }}
                  >
                    Asset Export
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex-grow flex items-center justify-center bg-black/60 rounded-[3rem] border border-stone-800 relative overflow-hidden p-10 group/canvas shadow-inner">
                {isGenerating ? (
                  <div className="text-center animate-in fade-in zoom-in duration-700">
                    <div className="relative w-32 h-32 mx-auto mb-12">
                      <div className="absolute inset-0 border-[8px] border-indigo-900/20 rounded-full"></div>
                      <div className="absolute inset-0 border-[8px] border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <Fingerprint className="absolute inset-0 m-auto w-10 h-10 text-indigo-500 animate-pulse" />
                    </div>
                    <p className="text-indigo-500 text-lg font-black tracking-[0.5em] uppercase mb-3 ml-[0.5em]">Color Mastering</p>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.25em] leading-relaxed max-w-xs mx-auto text-center">
                      작가님, 선택하신 팔레트와 톤 필터를 적용하여<br/>디자인 원형을 정밀하게 리페인팅 중입니다.
                    </p>
                  </div>
                ) : generatedImage ? (
                  <div className="relative flex flex-col items-center justify-center w-full h-full">
                    <div className="relative group animate-in zoom-in-95 duration-1000">
                      <img src={generatedImage} alt="Result" className="max-w-full max-h-[750px] object-contain shadow-[0_0_120px_rgba(99,102,241,0.15)] rounded-3xl border border-white/10" />
                      <div className="absolute top-8 left-8 bg-black/80 backdrop-blur-3xl px-6 py-4 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4 border-l-indigo-500 border-l-4">
                         <div className="bg-indigo-500 p-2 rounded-xl text-white">
                           <Pipette className="w-5 h-5" />
                         </div>
                         <div className="text-left">
                           <p className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.4em] mb-1">Color Balanced Result</p>
                           <p className="text-sm text-white font-black tracking-tight uppercase italic">{selectedTheme.name}</p>
                         </div>
                      </div>
                    </div>
                    
                    {/* Tone Filters UI */}
                    <div className="mt-8 flex gap-4 p-2 bg-neutral-900/80 rounded-[2rem] border border-neutral-800 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-4">
                      <button 
                        onClick={() => applyToneAndRender('cool')}
                        className={`flex items-center gap-3 px-6 py-3 rounded-[1.5rem] transition-all text-[11px] font-black uppercase tracking-widest ${
                          toneFilter === 'cool' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                      >
                        <ThermometerSnowflake className="w-4 h-4" /> Cool Tone
                      </button>
                      <button 
                        onClick={() => applyToneAndRender('warm')}
                        className={`flex items-center gap-3 px-6 py-3 rounded-[1.5rem] transition-all text-[11px] font-black uppercase tracking-widest ${
                          toneFilter === 'warm' ? 'bg-orange-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                      >
                        <ThermometerSun className="w-4 h-4" /> Warm Tone
                      </button>
                      <button 
                        onClick={() => applyToneAndRender('random')}
                        className={`flex items-center gap-3 px-6 py-3 rounded-[1.5rem] transition-all text-[11px] font-black uppercase tracking-widest ${
                          toneFilter === 'random' ? 'bg-indigo-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                      >
                        <Dices className="w-4 h-4" /> Random
                      </button>
                      <div className="w-px bg-neutral-800 mx-1"></div>
                      <button 
                        onClick={() => applyToneAndRender(null)}
                        className={`flex items-center gap-3 px-6 py-3 rounded-[1.5rem] transition-all text-[11px] font-black uppercase tracking-widest ${
                          toneFilter === null ? 'bg-neutral-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                      >
                        Default
                      </button>
                    </div>
                  </div>
                ) : originalImage ? (
                  <div className="relative text-center group w-full h-full flex flex-col items-center justify-center">
                    <img src={originalImage} alt="Preview" className="max-w-full max-h-[800px] object-contain opacity-20 grayscale blur-[4px] transition-all duration-1000" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                       <div className="bg-neutral-900/90 border border-neutral-700 px-14 py-12 rounded-[3.5rem] backdrop-blur-3xl shadow-2xl text-center border-t-indigo-500 max-w-md mx-auto">
                         <Contrast className="w-12 h-12 text-indigo-500 mx-auto mb-8 opacity-50" />
                         <p className="text-white font-black text-2xl tracking-tighter uppercase italic mb-3 leading-tight">Ready for Coloring</p>
                         <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.15em] leading-relaxed">
                           작가님, 원본 디자인의 <strong>형태 변형 없이</strong> 색채의 밸런스만 조율할 준비가 되었습니다.<br/>원하시는 배색 팔레트를 선택하고 결과물을 확인하세요.
                         </p>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="bg-neutral-800 w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-neutral-700 shadow-xl ring-1 ring-white/5">
                      <Palette className="w-12 h-12 text-neutral-600 animate-bounce" />
                    </div>
                    <p className="text-neutral-500 text-sm font-black uppercase tracking-[0.4em] italic">Paste Image to Start, Artist.</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 px-4">
              {[
                { icon: <Shield className="text-indigo-500" />, title: "Frozen Form", desc: "작가님의 조형을 완벽히 보호" },
                { icon: <Blend className="text-violet-400" />, title: "Tone Filter", desc: "쿨톤/웜톤/랜덤 밸런스 조율" },
                { icon: <Lock className="text-blue-500" />, title: "Absolute Lock", desc: "형태 변형 시도 100% 차단" },
                { icon: <Fingerprint className="text-neutral-400" />, title: "Artist Quality", desc: "무결성 정밀 리페인팅 결과" }
              ].map((f, i) => (
                <div key={i} className="bg-neutral-900/60 border border-neutral-800 p-5 rounded-[1.5rem] flex flex-col items-center text-center gap-3 transition-all hover:bg-neutral-800 hover:scale-105 duration-300 shadow-xl">
                  <div className="p-3 bg-black rounded-2xl border border-neutral-700 mb-2">{f.icon}</div>
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest">{f.title}</h4>
                  <p className="text-[9px] text-neutral-400 font-bold leading-tight">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
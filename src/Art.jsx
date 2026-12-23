// Product drawings made for this demo. A real client replaces them with photos.
const shapes = {
  phone: (c) => (<><rect x="23" y="4" width="54" height="92" rx="11" fill="#232a3d" /><rect x="27" y="9" width="46" height="82" rx="7" fill={c} /><rect x="41" y="12" width="18" height="6" rx="3" fill="#232a3d" /></>),
  laptop: (c) => (<><rect x="12" y="20" width="76" height="52" rx="5" fill="#232a3d" /><rect x="17" y="25" width="66" height="42" fill={c} /><path d="M2 74h96l-6 8H8z" fill="#8a91a5" /></>),
  buds: (c) => (<><g fill="#232a3d"><circle cx="35" cy="22" r="11" /><rect x="31" y="22" width="8" height="26" rx="4" /><circle cx="65" cy="22" r="11" /><rect x="61" y="22" width="8" height="26" rx="4" /></g><rect x="17" y="40" width="66" height="52" rx="24" fill={c} /><path d="M17 61h66" stroke="#8a91a5" strokeWidth="2" /></>),
  charger: (c) => (<><rect x="36" y="10" width="7" height="22" fill="#8a91a5" /><rect x="57" y="10" width="7" height="22" fill="#8a91a5" /><rect x="24" y="30" width="52" height="58" rx="11" fill={c} stroke="#8a91a5" /><rect x="41" y="68" width="18" height="7" rx="3.5" fill="#232a3d" /></>),
  powerbank: (c) => (<><rect x="26" y="8" width="48" height="84" rx="10" fill={c} /><g fill="#232a3d"><circle cx="40" cy="78" r="3" /><circle cx="50" cy="78" r="3" /><circle cx="60" cy="78" r="3" opacity=".3" /></g></>),
  case: (c) => (<><rect x="23" y="4" width="54" height="92" rx="13" fill={c} /><rect x="29" y="11" width="24" height="28" rx="8" fill="#232a3d" /></>),
  glass: (c) => (<><rect x="25" y="6" width="50" height="88" rx="10" fill={c} stroke="#121a4a" strokeWidth="2" /><path d="M36 62 64 28M36 76l14-17" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>),
  mouse: (c) => (<><rect x="30" y="12" width="40" height="76" rx="20" fill={c} /><path d="M50 13v30M31 43h38" stroke="#232a3d" strokeWidth="2" /><rect x="47" y="23" width="6" height="13" rx="3" fill="#232a3d" /></>),
}

export default function Art({ shape, color, size = 96 }) {
  return <svg className="art" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">{shapes[shape](color)}</svg>
}

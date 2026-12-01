import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

// Shows an "Install app" button when the browser says the app can be installed (Chrome, Edge). Shows nothing otherwise.
export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    const onReady = (e) => { e.preventDefault(); setPrompt(e); };
    const onInstalled = () => setPrompt(null);
    window.addEventListener('beforeinstallprompt', onReady);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onReady); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  if (!prompt) return null;
  async function install() {
    prompt.prompt();
    await prompt.userChoice;
    setPrompt(null);
  }
  return (
    <button type="button" className="btn btn-sm install-btn" onClick={install}>
      <Download size={15} aria-hidden="true" />Install app
    </button>
  );
}

import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import InstallButton from '../components/InstallButton';

const pub = (...p) => path.resolve(__dirname, '../../public', ...p);

describe('installable app files', () => {
  const manifest = JSON.parse(fs.readFileSync(pub('manifest.webmanifest'), 'utf8'));

  it('has a manifest that Chrome and Edge accept for installing', () => {
    expect(manifest.name).toBe('The Nova Protective Systems');
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  it('has every icon file the manifest and index.html point to', () => {
    for (const icon of manifest.icons) expect(fs.existsSync(pub(icon.src.replace(/^\//, '')))).toBe(true);
    expect(fs.existsSync(pub('icons', 'apple-touch-icon.png'))).toBe(true);
  });

  it('has a service worker that leaves backend requests alone', () => {
    const sw = fs.readFileSync(pub('sw.js'), 'utf8');
    expect(sw).toMatch(/url\.origin !== self\.location\.origin/);
    expect(sw).toMatch(/\/api\//);
  });
});

describe('Install app button', () => {
  it('shows nothing until the browser says the app can be installed, then offers it', async () => {
    render(<InstallButton />);
    expect(screen.queryByRole('button', { name: /install app/i })).toBeNull();
    const event = new Event('beforeinstallprompt', { cancelable: true });
    event.prompt = () => {};
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    await act(async () => { window.dispatchEvent(event); });
    expect(await screen.findByRole('button', { name: /install app/i })).toBeInTheDocument();
  });
});

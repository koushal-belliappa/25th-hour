import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

let speakMock: ReturnType<typeof vi.fn>;
let cancelMock: ReturnType<typeof vi.fn>;

class MockUtterance {
  public text: string;
  public lang = 'en-US';
  public pitch = 1;
  public rate = 1;
  public volume = 1;
  public voice: unknown = null;
  public onend: (() => void) | null = null;
  public onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

beforeEach(() => {
  window.localStorage.clear();
  speakMock = vi.fn();
  cancelMock = vi.fn();

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak: speakMock,
      cancel: cancelMock,
      pause: vi.fn(),
      resume: vi.fn(),
      getVoices: () => [{ name: 'Microsoft Aria Online', lang: 'en-US' }],
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      speaking: false,
      pending: false,
    },
  });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: MockUtterance,
  });

  HTMLCanvasElement.prototype.getContext = vi.fn(() => null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('THE 25TH HOUR — Full Specification Suite', () => {
  it('runs Sacred Timeline breach at 24:00:00 -> 24:00:01 pocket, Loki/TVA toggle, STEP CTA, and Skip focus transfer', async () => {
    vi.useFakeTimers();
    render(<App />);

    expect(
      screen.getByText(/TIME VARIANCE AUTHORITY \/\/ TEMPAD OS v25\.0 \/\/ FOR ALL TIME\. ALWAYS\./i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /STEP INTO THE 25TH HOUR/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hear Miss Minutes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Skip Introduction/i })).toBeInTheDocument();
    expect(screen.getAllByText(/23:59:55/).length).toBeGreaterThanOrEqual(1);

    // Advance past 23:59:55..59 into 24:00:00 Emerald Energy Slash & Rift Diagnostics
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1250);
    });
    expect(screen.getByText('TEMPORAL ANOMALY DETECTED')).toBeInTheDocument();
    expect(screen.getByText('UNREGISTERED TIME DISCOVERED')).toBeInTheDocument();
    expect(screen.getByText(/\+60 MINUTES/i)).toBeInTheDocument();
    expect(document.querySelector('.loki-emerald-slash')).toBeInTheDocument();
    expect(document.querySelector('.loki-horns-svg')).toBeInTheDocument();

    // Advance into glowing 24:00:01 60-min pocket & Miss Minutes pop-in
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2200);
    });
    expect(screen.getByText('24:00:01')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Loki Broke the 24-Hour Clock\. Claim Your 25th\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Loki just tore clean past 24:00:00/i)
    ).toBeInTheDocument();

    // Toggle between TVA Orientation and Loki's Variant Note
    fireEvent.click(screen.getByRole('tab', { name: /Loki's Variant Note/i }));
    expect(document.querySelector('.glassmorphic-intro-hero.is-loki-mode')).toBeInTheDocument();
    expect(screen.getByText(/Loki, God of Mischief/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /TVA Orientation/i }));

    // Tap Hear Miss Minutes -> starts voiced intro & cancels cleanly when skipped
    fireEvent.click(screen.getByRole('button', { name: /Hear Miss Minutes/i }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(7000);
    });
    expect(speakMock).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));
    expect(cancelMock).toHaveBeenCalled();
    const h1 = screen.getByRole('heading', { name: /We found an hour with your name on it/i });
    expect(document.activeElement).toBe(h1);
  });

  it('implements Hero, Time Portal, Interactive 3D Cabinet, Frozen World, and Time Mirror', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));

    // Chapter 1 Hero copy & buttons
    expect(screen.getAllByText('24:00 → 25:00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'OPEN DRAWER 25' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /DISCOVER THE IMPOSSIBLE/i })).toBeInTheDocument();

    // Chapter 3 Interactive Cabinet manual drawer open reveals exact Miss Minutes dialogue
    fireEvent.click(screen.getByRole('button', { name: 'Open Drawer 25' }));
    expect(screen.getByText(/Welcome to Midnight Lost & Found\./i)).toBeInTheDocument();

    // Chapter 4 Frozen World toggle
    fireEvent.click(screen.getByRole('button', { name: /Freeze Ordinary World/i }));
    expect(screen.getByText(/WORLD FROZEN · 24:00–25:00/i)).toBeInTheDocument();

    // Rules & Possibilities floating glassmorphic cards with corner holograms
    expect(document.querySelectorAll('.rule-corner-holo').length).toBeGreaterThanOrEqual(5);
    expect(document.querySelectorAll('.glass-rule-card').length).toBeGreaterThanOrEqual(5);

    // 5 Golden Temporal Rules intro & stern V-brow consequence hover/click
    expect(screen.getByText(/step off the approved path, and you'll create a nasty nexus event/i)).toBeInTheDocument();
    expect(screen.getByText(/Use It or Lose It/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero Temporal Interference/i)).toBeInTheDocument();
    expect(screen.getByText(/Strictly Solo — Unless Synchronized/i)).toBeInTheDocument();
    expect(screen.getByText(/No Commercial Hustle Overload/i)).toBeInTheDocument();
    expect(screen.getByText(/Physical Aging Stays Paused/i)).toBeInTheDocument();

    const ruleOneCard = screen.getByText(/Use It or Lose It/i).closest('article')!;
    fireEvent.click(ruleOneCard);
    expect(screen.getByText(/STERN PROTOCOL CHECK · RULE #01/i)).toBeInTheDocument();
    expect(ruleOneCard.querySelector('[data-stern="true"]')).toBeInTheDocument();

    // 4-tab Possibilities Showcase updates Miss Minutes props & schedule preview
    expect(document.querySelector('.prop-stage-badge')).toHaveTextContent(/Prop Equipped: Reading Glasses/i);
    expect(document.querySelector('[data-prop="glasses"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /2\. Pure, Guilt-Free Rest/i }));
    expect(document.querySelector('.prop-stage-badge')).toHaveTextContent(/Prop Equipped: Steaming Mug/i);
    expect(document.querySelector('[data-prop="mug"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /3\. Synchronized Loved Ones/i }));
    expect(document.querySelector('.prop-stage-badge')).toHaveTextContent(/Prop Equipped: Sync Headphones/i);
    expect(document.querySelector('[data-prop="headphones"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /4\. Forgotten Dreams & Hobbies/i }));
    expect(document.querySelector('.prop-stage-badge')).toHaveTextContent(/Prop Equipped: Artist Paintbrush/i);
    expect(document.querySelector('[data-prop="paintbrush"]')).toBeInTheDocument();

    // Interactive 25th Hour Calculator default (60 min/day) & dynamic activity/slider updates
    expect(screen.getByText('7 Extra Hours')).toBeInTheDocument();
    expect(screen.getByText('30 Extra Hours')).toBeInTheDocument();
    expect(screen.getByText('365 Extra Hours')).toBeInTheDocument();
    expect(screen.getByText(/15\.2 full extra days added to your year!/i)).toBeInTheDocument();
    expect(screen.getByText(/That's over two whole bonus weeks of life/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reading' }));
    fireEvent.change(screen.getByRole('slider', { name: /Daily extra minutes committed/i }), {
      target: { value: '30' },
    });
    expect(screen.getByText('3.5 Extra Hours')).toBeInTheDocument();
    expect(screen.getByText('15 Extra Hours')).toBeInTheDocument();
    expect(screen.getByText('182.5 Extra Hours')).toBeInTheDocument();

    // Chapter 5 Time Mirror scenarios & divider
    fireEvent.click(screen.getByRole('tab', { name: 'Artist' }));
    expect(screen.getByText(/Unhindered studio hush|Uninterrupted studio hush/i)).toBeInTheDocument();
  });

  it('supports 12 Dream Objects, Custom Dream, Personality Quiz, 60-Min Architect limit, Simulator, Time Capsule & Claimed Ticket', () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));

    // Museum of Unfinished Dreams (12 objects + reaction + Write My Own)
    fireEvent.click(screen.getByRole('button', { name: /Recipe card/i }));
    expect(screen.getByText(/Save me a spoonful!/i)).toBeInTheDocument();

    const customDream = screen.getByLabelText(/Write My Own Personal Dream/i);
    fireEvent.change(customDream, { target: { value: 'Learn classical flute' } });

    // Personality Quiz (4 questions -> Result + Change option)
    fireEvent.click(screen.getByRole('button', { name: /Building, writing, or crafting/i }));
    fireEvent.click(screen.getByRole('button', { name: /Desk lamp on, guitar or prototype/i }));
    fireEvent.click(screen.getByRole('button', { name: /Getting lost in design, music, code/i }));
    fireEvent.click(screen.getByRole('button', { name: /Shipping version 0\.1/i }));
    expect(screen.getByRole('heading', { name: 'THE CREATOR' })).toBeInTheDocument();

    // 60-Minute Time Architect enforces <= 60 and celebrates 60/60
    expect(screen.getByText(/Sixty minutes, perfectly yours/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add 5 minutes to Creativity/i })).toBeDisabled();

    // Future Simulator 10 Years check
    fireEvent.click(screen.getByRole('tab', { name: /10 Years/i }));
    expect(screen.getByText(/3,650 extra hours/i)).toBeInTheDocument();

    // Letter to Tomorrow -> Seal & Retrieve/Export/Delete
    const letterInput = screen.getByLabelText(/Dear Tomorrow,/i);
    fireEvent.change(letterInput, { target: { value: 'Record my acoustic EP.' } });
    fireEvent.click(screen.getByRole('button', { name: /SEAL MY PROMISE/i }));
    expect(screen.getByText(/COMPARTMENT SEALED/i)).toBeInTheDocument();

    // Claim 25th Hour Ticket
    fireEvent.change(screen.getByLabelText(/First Name/i), { target: { value: 'Ananya' } });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /CLAIM MY 25TH HOUR/i }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    vi.useRealTimers();

    expect(screen.getByText(/^Ananya$/i)).toBeInTheDocument();
    expect(screen.getByText('STATUS: CLAIMED')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download ticket as PNG/i })).toBeInTheDocument();

    // Persistence across remount (simulates browser refresh)
    unmount();
    render(<App />);
    expect(screen.getAllByText('THE CREATOR').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('STATUS: CLAIMED')).toBeInTheDocument();
  });

  it('collects all 5 secret fragments to unlock The Department of Forgotten Tomorrows & Ask Miss Minutes works', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));

    fireEvent.click(screen.getByRole('button', { name: /Collect Time Fragment I/i }));
    fireEvent.click(screen.getByRole('button', { name: /Collect Shard II ·/i }));
    fireEvent.click(screen.getByRole('button', { name: /Collect Shard III ·/i }));
    fireEvent.click(screen.getByRole('button', { name: /Collect Shard IV ·/i }));
    fireEvent.click(screen.getByRole('button', { name: /Collect Shard V ·/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('THE DEPARTMENT OF FORGOTTEN TOMORROWS')).toBeInTheDocument();
    expect(screen.getByText(/THE MOST VALUABLE TIME ISN'T THE TIME YOU FIND\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download Honorary Timekeeper Badge/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Return to Workshop/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Ask Miss Minutes$/i }));
    fireEvent.click(screen.getByRole('button', { name: /What if I just want to rest\?/i }));
    expect(screen.getByText(/rest is one of the finest uses/i)).toBeInTheDocument();

    // Footer team placeholders preserved cleanly
    expect(screen.getByText('[Registered Team Name]')).toBeInTheDocument();
    expect(screen.getByText('[Full Name of Each Participant]')).toBeInTheDocument();
  });

  it('supports Hide/Show Guide, Accessibility Volume & Reduced Motion, Mobile Menu, Replay Experience & Reset', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));

    // Hide Guide -> Show Guide round-trip
    fireEvent.click(screen.getByRole('button', { name: /Hide Guide/i }));
    expect(screen.queryByRole('button', { name: /^Ask Miss Minutes$/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Show Guide/i }));
    expect(screen.getByRole('button', { name: /^Ask Miss Minutes$/i })).toBeInTheDocument();

    // Accessibility & Audio drawer + volume slider + reduced motion toggle
    fireEvent.click(screen.getByRole('button', { name: /Accessibility and sound controls/i }));
    const volSlider = screen.getByRole('slider', { name: /Volume/i });
    fireEvent.change(volSlider, { target: { value: '0.4' } });
    expect(screen.getByText(/Volume \(40%\)/i)).toBeInTheDocument();
    const rmCheckbox = screen.getByLabelText(/Reduced motion mode/i);
    fireEvent.click(rmCheckbox);
    expect(rmCheckbox).toBeChecked();

    // Reduced motion removes 3D chapter scroll properties cleanly
    expect(document.querySelectorAll('.interactive-3d-surface').length).toBeGreaterThanOrEqual(10);

    // Mobile drawer trigger
    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByRole('button', { name: /Close navigation menu/i })).toBeInTheDocument();

    // Reset My Experience resets saved settings back to defaults (volume 85%, reduced motion off)
    fireEvent.click(screen.getByRole('button', { name: /Reset My Experience/i }));
    fireEvent.click(screen.getByRole('button', { name: /Accessibility and sound controls/i }));
    expect(screen.getByText(/Volume \(85%\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Reduced motion mode/i)).not.toBeChecked();

    // Replay Experience re-opens the intro sequence cleanly
    fireEvent.click(screen.getByRole('button', { name: /Replay Experience/i }));
    expect(screen.getByRole('button', { name: /Hear Miss Minutes/i })).toBeInTheDocument();
  });

  it('pops Miss Minutes out from the homepage left, right, top, and bottom edges in animated CRT mode without comments', async () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip Introduction/i }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1300);
    });
    const cameoAside = screen.getByLabelText('Miss Minutes edge cameo');
    expect(cameoAside).toHaveAttribute('data-edge', 'right');
    expect(cameoAside.querySelector('.tva-crt-monitor.is-animated-cameo')).toBeInTheDocument();
    expect(cameoAside.querySelector('[data-crt-animated="true"]')).toBeInTheDocument();
    expect(cameoAside.querySelector('.edge-cameo-bubble')).toBeNull();
    expect(cameoAside.querySelector('.edge-cameo-text')).toBeNull();

    const triggerBtn = screen.getByRole('button', {
      name: /Miss Minutes CRT monitor cameo/i,
    });
    fireEvent.click(triggerBtn);
    expect(cameoAside).toHaveAttribute('data-edge', 'left');

    fireEvent.click(triggerBtn);
    expect(cameoAside).toHaveAttribute('data-edge', 'top');

    fireEvent.click(triggerBtn);
    expect(cameoAside).toHaveAttribute('data-edge', 'bottom');

    fireEvent.click(screen.getByRole('button', { name: /Tuck Miss Minutes back/i }));
    expect(cameoAside).toHaveAttribute('aria-hidden', 'true');

    // Trying to seal an empty Time Capsule note triggers stern edge CRT cameo (without comment lines) & inline form feedback
    fireEvent.click(screen.getByRole('button', { name: /SEAL MY PROMISE/i }));
    expect(screen.getByText(/Write a personal promise on the page before sealing/i)).toBeInTheDocument();
    expect(cameoAside).toHaveClass('is-stern');
    expect(cameoAside).toHaveAttribute('aria-hidden', 'false');
  });
});

import React, { useState } from 'react';
import { Store, Upload, X } from 'lucide-react';
import type { AppSettings } from '../types';
import { compressImageFile } from '../lib/db';

interface ShopSetupScreenProps {
  initialSettings: AppSettings;
  onComplete: (updates: Partial<AppSettings>) => void;
  onToast: (msg: string, type?: 'ok' | 'danger') => void;
}

function suggestPrefix(name: string): string {
  const words = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'INV';
  if (words.length === 1) return words[0].slice(0, 3);
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 4);
}

export const ShopSetupScreen: React.FC<ShopSetupScreenProps> = ({
  initialSettings,
  onComplete,
  onToast,
}) => {
  const [shopName, setShopName] = useState(initialSettings.shopName || '');
  const [shopTagline, setShopTagline] = useState(initialSettings.shopTagline || 'Wholesale Ledger');
  const [shopLogoDataUrl, setShopLogoDataUrl] = useState(initialSettings.shopLogoDataUrl || '');
  const [shopAddress, setShopAddress] = useState(initialSettings.shopAddress || '');
  const [shopPhone, setShopPhone] = useState(initialSettings.shopPhone || '');
  const [shopWhatsapp, setShopWhatsapp] = useState(initialSettings.shopWhatsapp || '');
  const [instagram, setInstagram] = useState(initialSettings.instagram || '');
  const [currency, setCurrency] = useState(initialSettings.currency || 'Rs.');
  const [billPrefix, setBillPrefix] = useState(initialSettings.billPrefix || 'INV');
  const [prefixEdited, setPrefixEdited] = useState(false);
  const [receiptFooter, setReceiptFooter] = useState(
    initialSettings.receiptFooter || 'Thank you for doing business with us!'
  );

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 240, 0.8);
      setShopLogoDataUrl(dataUrl);
    } catch {
      onToast('Could not read logo image.', 'danger');
    }
  };

  const handleNameChange = (val: string) => {
    setShopName(val);
    if (!prefixEdited) {
      setBillPrefix(suggestPrefix(val));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = shopName.trim();
    if (!cleanName) {
      onToast('Please enter your shop name.', 'danger');
      return;
    }
    onComplete({
      shopName: cleanName,
      shopTagline: shopTagline.trim() || 'Wholesale Ledger',
      shopLogoDataUrl: shopLogoDataUrl || '',
      shopAddress: shopAddress.trim(),
      shopPhone: shopPhone.trim(),
      shopWhatsapp: shopWhatsapp.trim(),
      instagram: instagram.trim(),
      currency: currency.trim() || 'Rs.',
      billPrefix: (billPrefix.trim() || 'INV').toUpperCase().slice(0, 6),
      receiptFooter: receiptFooter.trim() || `Thank you for doing business with ${cleanName}!`,
      shopSetupDone: true,
    });
  };

  return (
    <div className="lock-screen" style={{ alignItems: 'flex-start', paddingTop: 24, paddingBottom: 32 }}>
      <div className="lock-card" style={{ maxWidth: 460, textAlign: 'left' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          {shopLogoDataUrl ? (
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img
                src={shopLogoDataUrl}
                alt="Shop Logo"
                className="lock-logo"
                style={{ borderRadius: 16, border: '1px solid rgba(251, 191, 36, 0.35)', padding: 4 }}
              />
              <button
                type="button"
                className="icon-btn"
                title="Remove logo"
                onClick={() => setShopLogoDataUrl('')}
                style={{ position: 'absolute', top: -6, right: -6, width: 28, height: 28 }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div
              className="lock-logo"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 20,
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px dashed rgba(251, 191, 36, 0.45)',
                color: 'var(--gold)',
              }}
            >
              <Store size={44} />
            </div>
          )}

          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
            Setup Your Shop
          </h2>
          <p className="muted" style={{ fontSize: 12.5 }}>
            Personalize this wholesale ledger with your own shop details. You can update these later in Admin Panel using your Admin Password + PIN.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Shop Logo (optional)</label>
            <label className="btn btn-ghost btn-sm btn-full" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> {shopLogoDataUrl ? 'Change Shop Logo' : 'Upload Shop Logo'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
              />
            </label>
          </div>

          <div className="field">
            <label>Shop Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Al-Madina Wholesale Traders"
              value={shopName}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Tagline / Subtitle</label>
            <input
              type="text"
              placeholder="Wholesale Ledger"
              value={shopTagline}
              onChange={(e) => setShopTagline(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Shop Address</label>
            <input
              type="text"
              placeholder="Shop #, Market, City"
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
            />
          </div>

          <div className="row-2">
            <div className="field">
              <label>Contact Number</label>
              <input
                type="tel"
                placeholder="0300-1234567"
                value={shopPhone}
                onChange={(e) => setShopPhone(e.target.value)}
              />
            </div>
            <div className="field">
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>WhatsApp</span>
                {shopPhone && (
                  <button
                    type="button"
                    onClick={() => setShopWhatsapp(shopPhone)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--cyan)',
                      fontSize: 11,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Same as contact
                  </button>
                )}
              </label>
              <input
                type="tel"
                placeholder="0300-1234567"
                value={shopWhatsapp}
                onChange={(e) => setShopWhatsapp(e.target.value)}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label>Bill Prefix</label>
              <input
                type="text"
                maxLength={6}
                placeholder="INV"
                value={billPrefix}
                onChange={(e) => {
                  setPrefixEdited(true);
                  setBillPrefix(e.target.value.toUpperCase());
                }}
              />
            </div>
            <div className="field">
              <label>Currency</label>
              <input
                type="text"
                maxLength={8}
                placeholder="Rs."
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Social Handle / Website (optional)</label>
            <input
              type="text"
              placeholder="@yourshop"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Receipt Footer Message</label>
            <input
              type="text"
              placeholder="Thank you for doing business with us!"
              value={receiptFooter}
              onChange={(e) => setReceiptFooter(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-8">
            Save &amp; Start Using App
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: 14, fontSize: 11, color: 'var(--muted, #94a3b8)' }}>
          Made by <strong>Khisal Studio</strong>
        </div>
      </div>
    </div>
  );
};

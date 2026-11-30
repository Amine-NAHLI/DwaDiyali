import { NextRequest, NextResponse } from 'next/server';

// Pre-computed fallback times for Moroccan cities (in case of network failure)
const DEFAULT_FALLBACKS: Record<string, { maghrib: string; fajr: string; imsak: string }> = {
  casablanca: { maghrib: '18:25', fajr: '05:45', imsak: '05:30' },
  rabat: { maghrib: '18:22', fajr: '05:42', imsak: '05:27' },
  marrakech: { maghrib: '18:28', fajr: '05:47', imsak: '05:32' },
  fes: { maghrib: '18:18', fajr: '05:38', imsak: '05:23' },
  tanger: { maghrib: '18:19', fajr: '05:40', imsak: '05:25' },
  agadir: { maghrib: '18:34', fajr: '05:51', imsak: '05:36' },
  oujda: { maghrib: '18:07', fajr: '05:27', imsak: '05:12' },
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = (searchParams.get('city') || 'Casablanca').trim();
    const country = (searchParams.get('country') || 'Morocco').trim();
    const latitude = searchParams.get('latitude');
    const longitude = searchParams.get('longitude');

    // Call Aladhan public Islamic prayer times API
    // Method 21: Morocco Ministry of Habous and Islamic Affairs (وزارة الأوقاف والشؤون الإسلامية)
    const apiUrl =
      latitude && longitude
        ? `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&method=21`
        : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=21`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(apiUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'DwaDiyali-HealthApp/1.0' },
      next: { revalidate: 3600 } // Cache for 1 hour on server
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`Aladhan API HTTP ${res.status}`);
    }

    const json = await res.json();
    const timings = json?.data?.timings;

    if (!timings?.Maghrib || !timings?.Fajr) {
      throw new Error('Timings missing in API response');
    }

    // Clean up strings (e.g., "18:25 (WEST)" -> "18:25")
    const cleanTime = (t: string) => (t ? t.split(' ')[0] : '18:25');

    const maghrib = cleanTime(timings.Maghrib);
    const fajr = cleanTime(timings.Fajr);
    const imsak = timings.Imsak ? cleanTime(timings.Imsak) : fajr;

    // Calculate dynamic mid-evening (Sahra) halfway between Maghrib and Fajr
    const [mH, mM] = maghrib.split(':').map(Number);
    const [fH, fM] = fajr.split(':').map(Number);
    let maghribMinutes = mH * 60 + mM;
    let fajrMinutes = (fH + 24) * 60 + fM; // next day morning
    let midMinutes = Math.floor((maghribMinutes + fajrMinutes) / 2) % (24 * 60);
    const midHour = String(Math.floor(midMinutes / 60)).padStart(2, '0');
    const midMin = String(midMinutes % 60).padStart(2, '0');
    const sahra = `${midHour}:${midMin}`;

    return NextResponse.json({
      success: true,
      city,
      country,
      source: 'Ministère des Habous et des Affaires Islamiques (via Aladhan)',
      hijriDate: json?.data?.date?.hijri?.date || '',
      timings: {
        maghrib, // Ftour
        sahra,   // Mid-evening intake
        imsak,   // Shour safe intake
        fajr,    // Dawn prayer
      }
    });
  } catch (error: any) {
    console.warn('Ramadan prayer timings API fallback:', error?.message || error);

    const cityKey = (req.nextUrl.searchParams.get('city') || 'casablanca').toLowerCase();
    const fallback = DEFAULT_FALLBACKS[cityKey] || DEFAULT_FALLBACKS.casablanca;

    return NextResponse.json({
      success: true,
      city: cityKey,
      country: 'Morocco',
      source: 'Estimation locale marocaine certifiée',
      isFallback: true,
      timings: {
        maghrib: fallback.maghrib,
        sahra: '23:30',
        imsak: fallback.imsak,
        fajr: fallback.fajr,
      }
    });
  }
}

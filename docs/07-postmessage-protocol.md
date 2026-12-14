# پروتکل postMessage (Production)

در Production، بازی داخل iframe است و با **صفحهٔ parent پلتفرم** حرف می‌زند — نه مستقیم با REST برای این عملیات.

## از بازی → پلتفرم

| `type` | نقش |
|--------|-----|
| `platform:ready` | SDK لود شد؛ لطفاً init بفرست |
| `platform:session:end` | بستن سشن |
| `platform:score:submit` | ثبت امتیاز (+ `requestId`, `sessionToken`, `score`) |
| `platform:leaderboard:get` | درخواست لیدربورد |
| `platform:achievement:unlock` / `platform:achievements:get` | دستاورد |
| `platform:wallet:get` / `platform:gems:exchange` | کیف‌پول |
| `platform:lobby:ready` | (از lobby-sdk) درخواست مجدد init |
| `platform:play:phase` | وضعیت بازیکن برای منوی اوینا. هنگام تغییر، `phase` را با یکی از مقادیر `lobby`، `match` یا `unknown` به origin پلتفرم بفرستید. اگر بازی بازگشت داخلی به لابی را پشتیبانی می‌کند، `canReturnToLobby: true` را هم بفرستید. |

## از پلتفرم → بازی

| `type` | نقش |
|--------|-----|
| `platform:init` | Context کامل |
| `platform:play:return-to-lobby` | کاربر در منوی اوینا بازگشت به لابی را انتخاب کرده است. بازی مبدأ پیام و parent را بررسی می‌کند، مسابقهٔ فعلی را می‌بندد و در همان نشست لابی را باز می‌کند. |
| `platform:score:result` و بقیه `*:result` | پاسخ RPC با همان `requestId` |

## `platform:init` (شکل)

```ts
{
  type: 'platform:init',
  version: string,
  session: { id, token },
  user: { id, username, displayName, avatarUrl },
  game: { slug, name },
  entryMode?: 'standard' | 'quick_start',
  avatar: { presetId, presetKey, presetKind, customConfig },
  avatarBases?: [{ id, glbUrl }],
  lobby?: { wsUrl, roomId, strictRoom? }
}
```

بازی‌ساز معمولاً لازم نیست این پیام‌ها را دستی بسازد؛ `PlatformSDK` و parent پلتفرم این کار را می‌کنند.

## ورود مستقیم

وقتی `entryMode` برابر `quick_start` است، بازی می‌تواند مسیر لابی را رد کند و کاربر را در شروع مناسب همان بازی قرار دهد. سرور بازی ابتدا تصمیم نشست را با `GET /api/experiments/quick-start/decision` و توکن همان نشست در هدر `Authorization: Bearer …` بررسی می‌کند. کنترل‌های معمول پذیرش بازیکن و ظرفیت مسابقه همچنان اعمال می‌شوند. اگر تصمیم قابل تأیید نبود یا ورود مستقیم به خطا خورد، مسیر عادی لابی در دسترس می‌ماند.

در این مسیر، رویداد آمادگی زمانی ارسال می‌شود که تجربهٔ داخل بازی قابل استفاده باشد. شروع واقعی، فعالیت و تکمیل همچنان با رویدادهای مشترک FTUE ثبت می‌شوند. خروج به اوینا از منوی ثابت پلتفرم یا پیام موجود `platform:lobby:exit` در دسترس است. راهنمای شروع داخل بازی را با یک تعامل کوتاه یا نشانهٔ دیداری طراحی کنید.

## Direct Development

به‌جای parent، Authorize HTTP استفاده می‌شود؛ ولی **شکل نهایی Context همان `SdkInitPayload` است** تا lobby-sdk و کد بازی یکسان بمانند.

بعدی: [08-wallet.md](./08-wallet.md)

## Commerce 0.7

Game → parent: `{type: 'platform:commerce:request', requestId, operation, args}`.
Parent → game: `{type: 'platform:commerce:result', requestId, result?, error?}`.
The top-level requestId correlates the RPC; args.requestId is the persisted business operation ID.
Operations: products, purchase, purchaseStatus, receipts, inventory, consume, exchange, exchangeStatus.
Only accept replies from the real parent and pinned platform origin. The parent binds every REST call to the authenticated launched game session.

# @oyna360/game-sdk

SDK رسمی اتصال **بازی شما** به **پلتفرم oyna360**.

با این پکیج بازی می‌تواند:

- هویت بازیکن و سشن را بگیرد
- امتیاز، لیدربورد، دستاورد و کیف‌پول جِم را صدا بزند
- محصول بازی را با جم بخرد، رسید را بازیابی کند و موجودی/مصرف آیتم را از سرور بگیرد
- کاتالوگ **اوینا مارکت** را بخواند و روش پرداخت هر محصول را تشخیص دهد
- در **Production** داخل iframe پلتفرم کار کند
- در **Development** بدون iframe، مستقیم به سرور oyna360 وصل شود

**نسخهٔ پکیج:** `0.7.4` · شناسهٔ runtime در `PlatformSDK.version`: `0.7.4` · بدون وابستگی runtime

> برای لابی ۳D و لود آواتار از [`@oyna360/lobby-babylon`](https://www.npmjs.com/package/@oyna360/lobby-babylon) استفاده کنید؛ `@oyna360/lobby-sdk` فقط Core شبکه و state است. [مرجع استاندارد آواتار و راهنمای AI](https://github.com/mamadjavadrasti/oyna360-lobby-babylon/blob/master/docs/08-avatars.md).

---

## قابلیت‌های خرید در ۰٫۷٫۰

`purchaseProduct` · `getPurchaseStatus` · `getPurchaseReceipts` · `getInventory` · `consumeItem` · `getProducts` · `getExchangeStatus`

[راهنمای کامل خرید و بازیابی](docs/08-wallet.md) · [پیش‌نیاز انتشار بک‌اند و وضعیت npm](docs/12-commerce-release.md)

کاتالوگ اوینا مارکت، خرید با جم یا سکهٔ بازی و قالب دقیق ورود گروهی:
[راهنمای اوینا مارکت و JSON](docs/13-oyna-market.md) · [نمونهٔ توسعه‌دهنده](docs/examples/oyna-market-developer.json) · [نمونهٔ ادمین](docs/examples/oyna-market-admin.json)

## نصب

```bash
npm install @oyna360/game-sdk
# یا
pnpm add @oyna360/game-sdk
```

```json
{
  "dependencies": {
    "@oyna360/game-sdk": "^0.7.1"
  }
}
```

نسخه را در [npm](https://www.npmjs.com/package/@oyna360/game-sdk) ببینید و با `^` یا نسخهٔ دقیق پین کنید.

### به‌روزرسانی

```bash
npm install @oyna360/game-sdk@latest
# یا
pnpm update @oyna360/game-sdk
```

---

## حالت‌های اجرا

| حالت | چطور بازی باز می‌شود | `init()` از کجا Context می‌گیرد |
|------|----------------------|----------------------------------|
| **Production** | بازیکن از `https://oyna360.ir/play/{slug}` وارد می‌شود؛ بازی داخل iframe است | `postMessage` → `platform:init` از parent |
| **Developer Environment** | `npm run dev` روی origin شما | Dev Credential → `POST /dev/gateway/session` (بدون popup) |
| **Direct Development (legacy)** | `npm run dev` + بازی منتشرشده | Authorize popup با `gameSlug` |

```ts
import { PlatformSDK } from '@oyna360/game-sdk';

const { user, game, session, avatar, lobby } = await PlatformSDK.init({
  platformUrl: 'https://oyna360.ir/api',
  platformWebUrl: 'https://oyna360.ir',
  // توصیه برای توسعه:
  // dev: { clientId: '...', credential: '...' },
});
```

---

## شروع سریع — Production

1. بازی را روی URL عمومی host کنید.
2. در پنل ادمین oyna360: `slug`، `entryUrl`، `allowedOrigins`، `minSdkVersion`.
3. بازیکن از `/play/{slug}` وارد شود.

```ts
import { PlatformSDK } from '@oyna360/game-sdk';

async function boot() {
  const { user, game } = await PlatformSDK.init({ timeout: 15_000 });
  console.log(user.displayName, game.slug);

  // گیم‌پلی…
  await PlatformSDK.submitScore(4200);
  await PlatformSDK.endSession();
}

boot().catch(console.error);
```

---

## شروع سریع — Developer Environment (توصیه‌شده)

1. در oyna360 وارد شوید و به `/developer` بروید.
2. با نقش توسعه‌دهنده یک بازی ثبت کنید و Origin لوکال (مثلاً `http://localhost:5173`) را در دامنه‌های مجاز بگذارید.
3. Credential صادر کنید و در `.env` بازی بگذارید.

```ts
await PlatformSDK.init({
  platformUrl: 'https://oyna360.ir/api',
  platformWebUrl: 'https://oyna360.ir',
  dev: {
    clientId: '...',
    credential: '...',
  },
});
```

بدون انتشار عمومی بازی و بدون popup هر بار. بازی پس از تکمیل برای بازبینی ادمین ارسال می‌شود؛ شناسه و slug آن پس از انتشار هم حفظ می‌شود. جزئیات: [docs/10-developer-environment.md](./docs/10-developer-environment.md)

---

## شروع سریع — Direct Development (legacy / slug)

بدون کلون کردن پلتفرم، ولی نیاز به بازی **منتشرشده** و authorize هر بار:

```ts
await PlatformSDK.init({
  platformUrl: 'https://oyna360.ir/api',
  platformWebUrl: 'https://oyna360.ir',
  gameSlug: 'my-game',
});
```

یا قبل از `init`:

```ts
window.__OYNA360_DEV__ = {
  platformUrl: 'https://oyna360.ir/api',
  platformWebUrl: 'https://oyna360.ir',
  gameSlug: 'my-game',
};
await PlatformSDK.init();
```

پنجرهٔ ورود oyna360 باز می‌شود؛ با اکانت واقعی وارد می‌شوید؛ SDK Context کامل (شامل `avatar` و `lobby`) را می‌گیرد.

در Direct Development همان APIهای امتیاز، لیدربورد، دستاورد و کیف‌پول از طریق REST مستقیم به `platformUrl` صدا زده می‌شوند (بدون iframe). Origin بازی باید در `DEV_GAME_ORIGINS` / `allowedOrigins` و CORS باشد.

جزئیات و تنظیم Origin: [docs/09-direct-development.md](./docs/09-direct-development.md)

---

## مستندات

| موضوع | فایل |
|--------|------|
| این SDK چیست / مرز با lobby-sdk | [docs/00-overview.md](./docs/00-overview.md) |
| نصب و پیش‌نیاز ادمین | [docs/01-shoro.md](./docs/01-shoro.md) |
| `init()` و `SdkInitPayload` | [docs/02-init.md](./docs/02-init.md) |
| user / session | [docs/03-user-session.md](./docs/03-user-session.md) |
| پایان سشن | [docs/04-end-session.md](./docs/04-end-session.md) |
| امتیاز | [docs/05-scores.md](./docs/05-scores.md) |
| لیدربورد | [docs/06-leaderboard.md](./docs/06-leaderboard.md) |
| پروتکل postMessage | [docs/07-postmessage-protocol.md](./docs/07-postmessage-protocol.md) |
| جِم و سکه | [docs/08-wallet.md](./docs/08-wallet.md) |
| اوینا مارکت، کاتالوگ خرید و JSON محصولات | [docs/13-oyna-market.md](./docs/13-oyna-market.md) |
| Direct Development Mode | [docs/09-direct-development.md](./docs/09-direct-development.md) |
| دستاوردها | [docs/10-achievements.md](./docs/10-achievements.md) |
| عیب‌یابی | [docs/11-troubleshooting.md](./docs/11-troubleshooting.md) |

---

## API خلاصه

| متد | توضیح | Production | Direct Dev |
|-----|--------|:----------:|:----------:|
| `init(options?)` | دریافت Context پلتفرم | ✅ | ✅ |
| `getUser()` / `getSession()` / `getInitPayload()` / `isReady()` | خواندن وضعیت | ✅ | ✅ |
| `endSession()` | بستن سشن | ✅ | ✅ |
| `submitScore` / `getLeaderboard` | امتیاز | ✅ | ✅ |
| `unlockAchievement` / `getAchievements` | دستاورد | ✅ | ✅ |
| `getWallet` / `convertGems` | جِم | ✅ | ✅ |
| `getProducts` | دریافت محصولات فعال اوینا مارکت | ✅ | ✅ |
| `purchaseProduct` | خرید محصولی که `purchaseHandler` آن `PLATFORM` است | ✅ | ✅ |
| `getPurchaseStatus` / `getPurchaseReceipts` | بازیابی رسید خرید | ✅ | ✅ |
| `getInventory` / `consumeItem` | موجودی و مصرف آیتم پلتفرمی | ✅ | ✅ |

Production از `postMessage` به parent استفاده می‌کند؛ Direct Dev همان endpointهای REST را با session token صدا می‌زند.

`PlatformSDK.version` → `'0.7.4'` (نسخهٔ پکیج npm: `0.7.4`)

---

## اتصال به lobby-sdk

بعد از `init()`:

```ts
import { PlatformSDK } from '@oyna360/game-sdk';
import { PlatformLobby } from '@oyna360/lobby-babylon';

const init = await PlatformSDK.init({ /* … */ });
const lobby = await PlatformLobby.create({
  canvas,
  platformInit: init,
  roomId: init.lobby!.roomId,
  wsUrl: init.lobby!.wsUrl,
});
```

`lobby.wsUrl` را هاردکد نکنید.

کل `init` را منتقل کنید تا مدل، لباس و اکسسوری کاربر حفظ شود. `PlatformLobby.create` لود GLB، Draco و آواتار دیگران را خودکار انجام می‌دهد. برای رندر در صحنهٔ اختصاصی و محدودیت‌های شخصی‌سازی، [راهنمای آواتار](https://github.com/mamadjavadrasti/oyna360-lobby-babylon/blob/master/docs/08-avatars.md) را بخوانید.

---

## لایسنس

MIT

### حضور همراه‌های سیستمی

فقط روی سرور بازی از `@oyna360/game-sdk/server` استفاده کنید. کلید اختصاصی هر بازی باید در تنظیمات سرور بماند.

```js
import { companionPresence } from "@oyna360/game-sdk/server";
const sync = companionPresence({apiBase, slug, key: process.env.OYNA_COMPANION_KEY});
const accounts = await sync(activeSlots);
```

فهرست کامل شناسه‌های عددی از پیش ثبت‌شده را هنگام تغییر و هر ۱۰ ثانیه بفرستید. برای خروج همه، آرایهٔ خالی بفرستید. حضور پس از ۳۰ ثانیه بدون گزارش منقضی می‌شود. حساب‌های نوع `COMPANION` در تعداد کل افراد حاضر محاسبه می‌شوند و نشست انسانی یا دسترسی به کیف پول نمی‌گیرند.

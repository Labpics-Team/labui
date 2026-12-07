# Chat: проверка Compose и установленного Maven SDK

Проверены изменения общего Compose-кода и Colors из commit
[`cd2f43b27158d9ee57e960e723767aa4d88c485a`](https://github.com/Labpics-Team/labui/commit/cd2f43b27158d9ee57e960e723767aa4d88c485a).
SHA256 девяти изменённых файлов `commonMain` сверены между репозиторием и Windows-производителем; список находится в [source-files.json](source-files.json).

## Результат

| Проверка | Итог |
| --- | --- |
| `ChatSourceRenderTest` | 6/6: 33 реальных рендера |
| `ChatPartsInteractionTest` | 2/2: запросы Play/Pause/Download и состояние приложения |
| `CompositionsRenderTest` | 1/1: композиции, темы, увеличенный текст |
| `NativeColorsTest` | 2/2: native solver совпадает с общей первой палитрой во всех четырёх режимах; жизненный цикл host |
| Внешний `ChatConsumerTest` | 1/1: четыре сцены Light/Dark × 100/200%, настоящие Play → Pause → Play |
| Maven после внешнего consumer | Все 110 файлов остались побайтно неизменны |

Адресная сборка, проверки и публикация локальных Maven-артефактов завершились за 37 секунд. Внешний Chat consumer — за 15 секунд. Ошибок, пропусков и падений нет. JUnit-отчёты лежат рядом; имя локального компьютера удалено из их необязательного поля `hostname`.

Матрица проверяет семь цветов Additional, миниатюру 44 dp, полосу 2 dp, отступы 8 dp, промежуток −4 dp между строками цитаты, LTR/RTL и масштаб текста 200%. Проверены восемь исходных пропорций медиа, Content с наложенным статусом, ContentedText со стыком 1 dp и Link с текстом перед preview. Длинное время сохраняет место для галочки, а Signature без Reply не добавляет пустую строку.

Для Sent, Delivered и Read сравниваются настоящие пиксели галочек: три состояния остаются различимыми на обеих поверхностях и поверх медиа во всех четырёх режимах Colors.

## Контраст на белом медиа

Подложка берётся из готовой роли `chat-status-overlay-fill`: alpha .60 в обычном режиме и .70 при повышенном контрасте. `chat-status-overlay-sent` сохраняет белый × .72 в обоих режимах, поэтому Sent остаётся отличим от Delivered. Native-компонент не переопределяет alpha локально.

В тесте используется реальный фон из PNG и цвет переднего плана из Colors. Тонкие сглаженные края не считаются полным цветом переднего плана. Полные значения и проверки порогов без округления записаны в `system-out` отчёта `ChatSourceRenderTest`.

| Сценарий | Минимум для времени | Минимум для значимой галочки |
| --- | ---: | ---: |
| Обычные incoming/outgoing поверхности | 4.6301:1 | 3.2321:1 |
| Белое медиа, обычный режим | 4.9469:1 | 3.4371:1 |
| Incoming/outgoing, повышенный контраст | 15.9825:1 | 6.4827:1 |
| Белое медиа, повышенный контраст | 7.2096:1 | 4.6777:1 |

Числа отражают восьмибитное смешивание Skia. Пороги: [4.5:1 для обычного текста](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [7:1 в режиме повышенного контраста](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html), [3:1 для значимых графических состояний](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Геометрия исходного Status сохранена: время 48 × 16 dp, галочка 16 × 16 dp, overlay 80 × 32 dp, padding 8 dp, inset 4 dp.

## Установка отдельным потребителем

Локальная версия: `0.1.0-readiness.chat.20261128.final`.

Проверены четыре координаты:

- `pics.lab:ui-compose:0.1.0-readiness.chat.20261128.final`
- `pics.lab:ui-compose-desktop:0.1.0-readiness.chat.20261128.final`
- `pics.lab:ui-colors:0.1.0-readiness.chat.20261128.final`
- `pics.lab:ui-colors-desktop:0.1.0-readiness.chat.20261128.final`

Производитель: `D:\AgentTemp\labui-native-producer-reviewed-20261128\native\compose`.
Maven: `D:\AgentTemp\labui-maven-chat-final-reviewed-20261128`.
Отдельное приложение: `D:\AgentTemp\labui-native-consumer-reviewed-20261128\consumer`.
В каталоге приложения отсутствует исходный SDK. Проверка выполнялась с `installedSdk=true`; source substitution и `includeBuild` запрещены штатными настройками consumer.

```text
gradlew :desktopTest --tests "pics.lab.ui.Chat*" --tests "pics.lab.ui.CompositionsRenderTest" :ui-colors:desktopTest

gradlew -p consumer desktopTest --tests "pics.lab.ui.sample.ChatConsumerTest" -PinstalledSdk=true -PuiRepository=D:/AgentTemp/labui-maven-chat-final-reviewed-20261128 -PuiVersion=0.1.0-readiness.chat.20261128.final -PiconsRepository=D:/AgentTemp/icons-maven-readiness-20261128 -PiconsVersion=0.0.0-ci.2282d3f6f4f0628878b273c346bf77b3e7393f95
```

Использовались JDK 21 и `SKIKO_RENDER_API=OPENGL`. Maven произведён штатными `publishKotlinMultiplatformPublicationToDistributionRepository` и `publishDesktopPublicationToDistributionRepository` для UI и UI Colors.

[maven-inventory.json](maven-inventory.json) содержит размер и SHA256 каждого из 110 файлов. Инвентарь до и после установленного consumer одинаков. SHA256 сохранённого JSON:

```text
2ca9341a4689c6f39cb33a696e666b9086264b2c532c53d1d61a6fb3aca6368d
```

Это адресная проверка локальной desktop-сборки. Официальные Android/iOS/desktop проверки выполняет Native Compose CI, а публичную версию `0.1.0` выпускает отдельный Native SDK release workflow после слияния. Отчёты прежнего локального Maven до исправления Status здесь не смешиваются с итоговой версией.

## Выбранные рендеры

Сохранены семь показательных source-сцен и один рендер установленного приложения:

- [Цитата, Light / 100%](quote-Light-Ltr-1.0.png)
- [Цитата, Dark / 100%](quote-Dark-Ltr-1.0.png)
- [Цитата, Dark / RTL / 200%](quote-Dark-Rtl-2.0.png)
- [Три статуса, белое медиа, Dark / RTL / повышенный контраст](status-Dark-Rtl-more.png)
- [Content](composition-Content.png)
- [ContentedText](composition-ContentedText.png)
- [Link](composition-Link.png)
- [Установленный consumer, Dark / 200%](chat-consumer-dark-200.png)

Проверка обнаружила две границы, которые нельзя обеспечить одной точностью переноса макета: исходная прозрачность не гарантирует читаемость на светлом фото, а общая вторичная текстовая роль может совпасть с основной в режиме повышенного контраста. Эти решения принадлежат общему профилю Status и Colors; тест подтверждает контраст и различимость состояний в реальном рендере.

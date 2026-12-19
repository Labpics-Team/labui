# Установка и выпуск Lab UI для Compose

## Подключение своего приложения

Для компонентов и готовых палитр достаточно `ui-compose`. В пакет входят Geist,
текстуры и четыре палитры: светлая и тёмная с обычным или повышенным контрастом.
Не нужно скачивать `colors-release.json`, подключать `ui-colors` или собирать Icons.

Выберите один выпуск **Lab UI Compose** в
[GitHub Releases](https://github.com/Labpics-Team/labui/releases). В `gradle.properties`
задайте `labUiRepository` (Public Maven URL с точным коммитом) и `labUiVersion`
(версия `pics.lab:ui-compose`) из этого выпуска.

В `settings.gradle.kts` добавьте два источника в `dependencyResolutionManagement.repositories`
рядом с `google()` и `mavenCentral()`. Motion подтягивается как зависимость UI:

```kotlin
maven(providers.gradleProperty("labUiRepository").get())
maven("https://raw.githubusercontent.com/Labpics-Team/lab-motion/maven-compose-v0.1.0/")
```

В `build.gradle.kts` модуля Compose Multiplatform:

```kotlin
val labUiVersion = providers.gradleProperty("labUiVersion").get()
kotlin {
    sourceSets {
        commonMain.dependencies { implementation("pics.lab:ui-compose:$labUiVersion") }
    }
}
```

Задайте тему для всего экрана. При смене настроек экран выберет готовую
палитру без вызова нативного решателя:

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import pics.lab.ui.LabButton
import pics.lab.ui.LabPreferences
import pics.lab.ui.LabTheme
import pics.lab.ui.LabThemeState
import pics.lab.ui.initialLabColors

@Composable
fun Editor(preferences: LabPreferences, onSave: () -> Unit) {
    val theme = remember(preferences) {
        LabThemeState(initialLabColors(preferences), preferences)
    }
    LabTheme(theme) { LabButton("Сохранить", onSave) }
}
```

### Если нужен нативный решатель Colors

Для `LabThemeState.update` с `LabColorsProgramHost` на Desktop и Android
сохраните `colors-release.json` из корня того же Maven-репозитория или архива
рядом с `settings.gradle.kts`. В тот же список репозиториев добавьте:

```kotlin
val colors = groovy.json.JsonSlurper().parse(file("colors-release.json")) as Map<*, *>
maven("https://raw.githubusercontent.com/${colors["githubRepository"]}/${colors["mavenRepositoryCommit"]}/")
```

В `kotlin.sourceSets` добавьте только нужные платформы:

```kotlin
desktopMain.dependencies { implementation("pics.lab:ui-colors:$labUiVersion") }
androidMain.dependencies { implementation("pics.lab:ui-colors:$labUiVersion") }
```

Для Android включите core library desugaring с `desugar_jdk_libs:2.1.5`, как в
[примере](consumer/androidApp/build.gradle.kts). На iOS вместо `ui-colors` нужен
[Swift-адаптер](consumer/iosApp/LabColorsProgramHost.swift). В примере
[`prepare.py`](consumer/iosApp/prepare.py) берёт `colors-release.json` из корня
`native/compose`, скачивает Colors SwiftPM и проверяет SHA256 перед распаковкой.

## Координаты и границы поддержки

| Зависимость | Содержимое | Платформы Kotlin |
| --- | --- | --- |
| `pics.lab:ui-compose:<version>` | Компоненты, тема, материалы, шрифты, общие контракты | `desktop`, `android`, `iosArm64`, `iosSimulatorArm64` |
| `pics.lab:ui-colors:<version>` | Native Colors Program host для UI | `desktop`, `android` |

Укажите зависимость `ui-compose`. Платформу (`ui-compose-desktop` и другие)
выберет Gradle. Для Apple поставляется UI KLIB.
Отдельного SwiftPM SDK Lab UI и Apple-варианта `ui-colors` нет.

Согласованные Kotlin/Compose/AGP закреплены в
[`gradle/libs.versions.toml`](gradle/libs.versions.toml). Текущая конфигурация:
JDK 21, wrapper Gradle 9.3.1, Android compile SDK 37, Android API 33+, sample iOS 15.0+.
Desktop CI охватывает Windows, macOS и Linux. Native-зависимости, графический backend
и доступность имеют [платформенные требования](README.md#графический-backend-desktop-host).
Java Accessibility/XCTest не подтверждают NVDA, VoiceOver или TalkBack.
Windows ARM и другие GPU требуют отдельной проверки.

## Локальная Maven-поставка

Публикуйте в новый пустой каталог, с отдельной версией. Из корня checkout:

```sh
sdk_repository=/absolute/empty/labui-maven
sdk_version=0.1.0-local.1
bash native/compose/gradlew -p native/compose \
  publishKotlinMultiplatformPublicationToDistributionRepository \
  publishDesktopPublicationToDistributionRepository \
  -PpublicationVersion="$sdk_version" -PpublicationRepository="$sdk_repository"
```

Задачи без ведущего `:` публикуют UI и `ui-colors` из обоих Gradle-проектов.
Для Android выберите `publishAndroidPublicationToDistributionRepository`.
Полный выпуск вызывает `publishAllPublicationsToDistributionRepository` на macOS
и включает оба Apple target. Root metadata и нужный target нужны вместе.

Для полного sample с Icons опубликуйте штатный Icons checkout через те же задачи
в **другой** Maven-каталог с его `publicationVersion`. Принятая revision закреплена
в [prepare-native-sdk](../../.github/actions/prepare-native-sdk/action.yml).
Генератор требует `pnpm install --frozen-lockfile` в официальном Icons checkout.
Сам UI SDK этого каталога не требует.

Скопируйте sample во внешнюю пустую директорию. Переносятся приложение, wrapper,
version catalog и Colors descriptor, но не исходники UI:

```sh
python3 native/compose/scripts/prepare-installed-consumer.py /absolute/empty/labui-installed
bash /absolute/empty/labui-installed/gradlew \
  -p /absolute/empty/labui-installed/consumer desktopTest compileKotlinDesktop \
  -PuiRepository="$sdk_repository" -PuiVersion="$sdk_version" \
  -PiconsRepository=/absolute/icons-maven -PiconsVersion=0.0.0-local.1
```

Внешняя копия включает `installedSdk=true`: явные версии и Maven-каталоги обязательны,
`uiSource`, `motionSource`, `iconsSource` и `--include-build` отклоняются.
Удалите такие свойства и из `ORG_GRADLE_PROJECT_*` переменных окружения.
Development composite остаётся отдельным явным режимом исходного sample.

## Выпуск проверенных файлов

[`native-release.yml`](../../.github/workflows/native-release.yml) запускается вручную
с новой версией. `publish=false` проверяет весь путь без публичного тега.
`publish=true` разрешён только для `main`.

1. Один macOS runner публикует root и все target-публикации в новый локальный Maven.
2. Проверяются компонентные desktop-тесты и внешний consumer: desktop tests,
   packaged desktop interaction, Android APK compilation, iOS simulator и device
   framework links. В consumer отсутствуют SDK checkout и source substitution.
3. `labui-release.json` фиксирует source SHA, координаты, размер и SHA256 каждого файла.
   Проверяются файлы Gradle metadata и ссылки на все target-публикации.
   После consumer-прогона байты проверяются повторно.
4. Отдельный job получает этот каталог через однодневный CI artifact и публикует
   без пересборки. Maven tree сохраняется Git commit под тегом `maven-compose-v<version>`.
   Команда не допускает принудительной перезаписи существующего тега.
5. GitHub Release содержит source SHA, точный Maven commit, архив тех же файлов
   и SHA256 архива. Установка по commit не зависит от перемещения тега.
   При неудаче уже существующая версия не заменяется: перед возобновлением
   публикации необходимо проверить сохранённые файлы.

Только отдельный publication job получает `GITHUB_TOKEN` с записью contents.
Public Maven устанавливается без токена. GitHub Packages Maven требует авторизацию
даже для публичных пакетов, поэтому сохранён действующий в Labpics путь через Git.
Новые сервер, подписка и секрет не требуются.

Обычный **Native Compose** CI также потребляет локальный Maven на трёх desktop ОС,
Android API 33/35 и iOS. Результат оценивается по конкретному запуску; процедура
не заменяет квитанцию успешной проверки или публикации.

## Первоисточники

- [Kotlin: root и target-публикации](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)
- [Android KMP: штатная Maven-публикация](https://developer.android.com/kotlin/multiplatform/plugin)
- [Gradle Maven Publish](https://docs.gradle.org/current/userguide/publishing_maven.html)
- [GitHub Maven: авторизация](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry)

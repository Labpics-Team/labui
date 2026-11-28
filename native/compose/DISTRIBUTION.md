# Установка и выпуск Lab UI для Compose

SDK устанавливается как Kotlin Multiplatform Maven-зависимости. Gradle выбирает
JAR, Android AAR или Apple KLIB из общего координата. Geist, color Programs и
ресурсы материалов входят в публикацию UI.

## Состояние поставки

На 28 ноября 2026 публичный тег Lab UI `maven-compose-v0.1.0` отсутствует.
Подготовлен workflow **Native SDK release**: проверка отдельного установленного
приложения, затем необязательная публикация тех же файлов. Фактические версия и
Maven URL появятся в GitHub Release после успешного запуска с `publish=true`.
До этого SDK устанавливается из локального Maven по процедуре ниже.
Пример больше не использует адрес несуществующего выпуска по умолчанию.

Motion уже опубликован как `pics.lab:motion-compose:0.1.0`. Colors закреплён в
[`colors-release.json`](colors-release.json): версия содержит source commit,
Maven URL использует точный commit репозитория. Этот descriptor без изменений
включается в Maven-поставку UI. Icons не входит в зависимости SDK. Полный sample
отдельно использует Icons; CI публикует его принятую официальную revision в другой
локальный Maven. Это не объявляет публичного выпуска Icons.

## Координаты и границы поддержки

| Координат | Содержимое | Kotlin targets |
| --- | --- | --- |
| `pics.lab:ui-compose:<version>` | Компоненты, тема, материалы, шрифты, общие контракты | `desktop`, `android`, `iosArm64`, `iosSimulatorArm64` |
| `pics.lab:ui-colors:<version>` | Native Colors Program host для UI | `desktop`, `android` |

Приложение добавляет общий координат; платформенные `ui-compose-desktop` и
подобные имена выбирает Gradle. Apple использует UI KLIB и Swift-host над отдельным
закреплённым Colors SwiftPM-пакетом. У `ui-colors` нет Apple-варианта; самостоятельного
SwiftPM SDK Lab UI этот выпуск не содержит.

Согласованные Kotlin/Compose/AGP закреплены в
[`gradle/libs.versions.toml`](gradle/libs.versions.toml). Текущая конфигурация:
JDK 21, wrapper Gradle 9.3.1, Android compile SDK 37, Android API 33+, sample iOS 15.0+.
Desktop CI охватывает Windows, macOS и Linux. Native-зависимости, графический backend
и доступность имеют [платформенные требования](README.md#графический-backend-desktop-host).
Java Accessibility/XCTest не подтверждают NVDA, VoiceOver или TalkBack.
Windows ARM и другие GPU требуют отдельной проверки.

## Подключение своего приложения

Возьмите `version` и Maven URL **с точным commit** из GitHub Release. Скачайте
`colors-release.json` из того же Maven URL или архива и сохраните рядом с Gradle
settings приложения. Не подменяйте его descriptor из текущего main.

`settings.gradle.kts`:

```kotlin
import groovy.json.JsonSlurper

pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
val colors = JsonSlurper().parse(file("colors-release.json")) as Map<*, *>
dependencyResolutionManagement {
    repositories {
        maven(providers.gradleProperty("labUiRepository").get())
        maven("https://raw.githubusercontent.com/Labpics-Team/lab-motion/maven-compose-v0.1.0/")
        maven("https://raw.githubusercontent.com/${colors["githubRepository"]}/${colors["mavenRepositoryCommit"]}/")
        google()
        mavenCentral()
    }
}
```

Укажите полученные `labUiRepository` и `labUiVersion` в `gradle.properties`.
В существующем Compose Multiplatform модуле:

```kotlin
val labUiVersion = providers.gradleProperty("labUiVersion").get()
kotlin {
    sourceSets {
        commonMain.dependencies { implementation("pics.lab:ui-compose:$labUiVersion") }
        // Только для JVM/Android host с Native Colors solver:
        desktopMain.dependencies { implementation("pics.lab:ui-colors:$labUiVersion") }
        androidMain.dependencies { implementation("pics.lab:ui-colors:$labUiVersion") }
    }
}
```

Android включает core library desugaring с `desugar_jdk_libs:2.1.5`, как в
[`consumer/androidApp`](consumer/androidApp/build.gradle.kts). Для iOS
[`prepare.py`](consumer/iosApp/prepare.py) скачивает закреплённый Colors SwiftPM и
проверяет SHA256 до распаковки. Компоненты используются внутри `LabTheme`;
готовые формы находятся в [`consumer/src/commonMain`](consumer/src/commonMain).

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

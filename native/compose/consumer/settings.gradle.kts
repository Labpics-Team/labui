pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
val installedSdk = providers.gradleProperty("installedSdk").orNull == "true"
val sourceProperties = listOf("uiSource", "motionSource", "iconsSource")
require(providers.gradleProperty("uiRepository").isPresent || providers.gradleProperty("uiSource").isPresent) {
    "Set uiRepository to a published Maven URL/local directory, or uiSource for explicit development"
}
if (installedSdk) {
    require(sourceProperties.none { providers.gradleProperty(it).isPresent }) {
        "Installed SDK verification cannot substitute UI, Motion or Icons source builds"
    }
    require(gradle.startParameter.includedBuilds.isEmpty()) {
        "Installed SDK verification cannot use --include-build"
    }
    for (property in listOf("uiRepository", "uiVersion", "iconsRepository", "iconsVersion")) {
        require(!providers.gradleProperty(property).orNull.isNullOrBlank()) {
            "Installed SDK verification requires an explicit $property"
        }
    }
}
extra["colorsReleaseFile"] = file("../colors-release.json")
apply(from = "../gradle/colors-release.settings.gradle.kts")
dependencyResolutionManagement {
    versionCatalogs { create("libs") { from(files("../gradle/libs.versions.toml")) } }
    repositories {
        providers.gradleProperty("iconsRepository").orNull?.let { repository -> maven { url = uri(repository) } }
        providers.gradleProperty("uiRepository").orNull?.let { repository -> maven { url = uri(repository) } }
        maven { url = uri(providers.gradleProperty("motionRepository").orElse("https://raw.githubusercontent.com/Labpics-Team/lab-motion/maven-compose-v0.1.0/").get()) }
        google(); mavenCentral()
    }
}
rootProject.name = "ui-compose-consumer"
include(":androidApp")
// Composite builds are a development option, never an installed SDK acceptance path.
if (!installedSdk) {
    providers.gradleProperty("uiSource").orNull?.let { includeBuild(it) { name = "lab-ui" } }
    providers.gradleProperty("motionSource").orNull?.let { includeBuild(it) { name = "lab-motion" } }
    providers.gradleProperty("iconsSource").orNull?.let { includeBuild(it) { name = "lab-icons" } }
}

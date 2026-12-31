import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("kotlin-android")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}

android {
    namespace = "com.example.ledger"
    compileSdk = 36
    ndkVersion = flutter.ndkVersion
    flavorDimensions += "environment"

    signingConfigs {
        create("prod") {
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
            storePassword = keystoreProperties.getProperty("storePassword")

            val stFile = keystoreProperties.getProperty("storeFile")
            if (stFile != null) {
                storeFile = file(stFile)
            }
        }

        create("dev") {
            keyAlias = keystoreProperties.getProperty("dev_keyAlias")
            keyPassword = keystoreProperties.getProperty("dev_keyPassword")
            storePassword = keystoreProperties.getProperty("dev_storePassword")

            val stFile = keystoreProperties.getProperty("dev_storeFile")
            if (stFile != null) {
                storeFile = file(stFile)
            }
        }
    }

    productFlavors {
        create("dev") {
            dimension = "environment"
            versionNameSuffix = "-dev"
            signingConfig = signingConfigs.getByName("dev")
            resValue("string", "app_name", "BrickBook Dev")
        }

        create("prod") {
            dimension = "environment"
            signingConfig = signingConfigs.getByName("prod")
            resValue("string", "app_name", "BrickBook")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = true
    }

    kotlin {
        compilerOptions {
            jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        }
    }

    defaultConfig {
        applicationId = "com.example.ledger"
        minSdk = 24
        targetSdk = 36
        versionCode = flutter.versionCode
        versionName = flutter.versionName

        ndk {
            abiFilters += listOf(
                "arm64-v8a",
                "armeabi-v7a",
                "x86",
                "x86_64"
            )
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
        }
    }
}

flutter {
    source = "../.."
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")
}
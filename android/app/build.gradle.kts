import java.util.Properties

plugins {
    id("com.android.application")
}

val signingPropsFile = rootProject.file("signing.properties")
val signingProps = Properties().apply {
    if (signingPropsFile.exists()) {
        signingPropsFile.inputStream().use { load(it) }
    }
}

android {
    namespace = "com.dacronje.kidspictionary"
    compileSdk = 36
    buildToolsVersion = "36.0.0"

    defaultConfig {
        minSdk = 26
        targetSdk = 36
        versionCode = 6
        versionName = "2.0.0"
    }

    // Two installable apps from one source. Both IDs are already on tablets, so never change them.
    flavorDimensions += "edition"
    productFlavors {
        create("standard") {
            dimension = "edition"
            applicationId = "com.dacronje.kidspictionary"
        }
        create("play") {
            dimension = "edition"
            applicationId = "com.dacronje.kidspictionary.play"
        }
    }

    signingConfigs {
        create("release") {
            val envKsPath = System.getenv("ANDROID_KEYSTORE_PATH")
            val propKsPath = signingProps.getProperty("storeFile")
            val ksFile = when {
                !envKsPath.isNullOrBlank() -> file(envKsPath)
                !propKsPath.isNullOrBlank() -> rootProject.file(propKsPath)
                else -> null
            }
            if (ksFile != null && ksFile.exists()) {
                storeFile = ksFile
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                    ?: signingProps.getProperty("storePassword")
                keyAlias = System.getenv("ANDROID_KEYSTORE_ALIAS")
                    ?: signingProps.getProperty("keyAlias")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
                    ?: System.getenv("ANDROID_KEYSTORE_PASSWORD")
                    ?: signingProps.getProperty("keyPassword")
            }
            enableV1Signing = true
            enableV2Signing = true
            enableV3Signing = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            // Without the release key Gradle writes unsigned APKs. It never invents a new identity.
            val relSigning = signingConfigs.getByName("release")
            if (relSigning.storeFile != null && relSigning.storeFile!!.exists()) {
                signingConfig = relSigning
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // The dependency list Google Play asks for is of no use in a sideloaded game with no dependencies.
    dependenciesInfo {
        includeInApk = false
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

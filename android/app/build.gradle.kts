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
    compileSdk = 35
    buildToolsVersion = "35.0.0"

    defaultConfig {
        applicationId = "com.dacronje.kidspictionary.play"
        minSdk = 26
        targetSdk = 35
        versionCode = (project.findProperty("appVersionCode") as String?)?.toInt() ?: 5
        versionName = (project.findProperty("appVersionName") as String?) ?: "1.3.0"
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
            val relSigning = signingConfigs.getByName("release")
            if (relSigning.storeFile != null && relSigning.storeFile!!.exists()) {
                signingConfig = relSigning
            }
        }
        debug {
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

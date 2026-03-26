const { withMainApplication } = require('@expo/config-plugins');

function patchMainApplication(source) {
  // Remove obsolete RN entrypoint usages that break on some RN/Expo combos.
  source = source.replace(
    /import com\\.facebook\\.react\\.ReactNativeApplicationEntryPoint\\.loadReactNative\\s*\\n/g,
    ''
  );
  source = source.replace(/import com\\.facebook\\.react\\.ReactNativeApplicationEntryPoint\\s*\\n/g, '');
  source = source.replace(/\\n\\s*loadReactNative\\(this\\)\\s*\\n/g, '\\n');

  // Ensure SoLoader import exists.
  if (!source.includes('import com.facebook.soloader.SoLoader')) {
    if (source.includes('import com.facebook.react.defaults.DefaultReactNativeHost')) {
      source = source.replace(
        /import com\\.facebook\\.react\\.defaults\\.DefaultReactNativeHost\\s*\\n/,
        (m) => `${m}import com.facebook.soloader.SoLoader\\n`
      );
    } else {
      source = source.replace(/^(package [^\\n]+\\n)/, `$1\\nimport com.facebook.soloader.SoLoader\\n`);
    }
  }

  // Ensure SoLoader.init is called after super.onCreate().
  if (!source.includes('SoLoader.init(this, false)')) {
    source = source.replace(
      /override fun onCreate\\(\\) \\{\\s*\\n\\s*super\\.onCreate\\(\\)\\s*\\n/,
      (m) => `${m}    SoLoader.init(this, false)\\n`
    );
  }

  // If DefaultNewArchitectureEntryPoint.load() appears, ensure it is guarded.
  source = source.replace(
    /\\n\\s*DefaultNewArchitectureEntryPoint\\.load\\(\\)\\s*\\n/g,
    '\\n    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {\\n      DefaultNewArchitectureEntryPoint.load()\\n    }\\n'
  );

  return source;
}

module.exports = function withSoLoaderInit(config) {
  return withMainApplication(config, (config) => {
    config.modResults.contents = patchMainApplication(config.modResults.contents);
    return config;
  });
};

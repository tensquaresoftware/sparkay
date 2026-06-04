const { IOSConfig, withXcodeProject } = require('@expo/config-plugins');

const DEFAULT_APPLE_TEAM_ID = '4RGCLLCYPJ';

function applyAutomaticSigning(project, appleTeamId) {
  const quotedAppleTeamId = `"${appleTeamId}"`;
  const targets = IOSConfig.Target.findSignableTargets(project);

  for (const [nativeTargetId, nativeTarget] of targets) {
    IOSConfig.XcodeUtils.getBuildConfigurationsForListId(
      project,
      nativeTarget.buildConfigurationList
    )
      .filter(([, item]) => item.buildSettings.PRODUCT_NAME)
      .forEach(([, item]) => {
        item.buildSettings.CODE_SIGN_STYLE = 'Automatic';
        item.buildSettings.CODE_SIGN_IDENTITY = '"Apple Development"';
        item.buildSettings.DEVELOPMENT_TEAM = quotedAppleTeamId;
        delete item.buildSettings.PROVISIONING_PROFILE;
        delete item.buildSettings.PROVISIONING_PROFILE_SPECIFIER;
      });

    Object.entries(IOSConfig.XcodeUtils.getProjectSection(project))
      .filter(IOSConfig.XcodeUtils.isNotComment)
      .forEach(([, item]) => {
        if (!item.attributes.TargetAttributes) {
          item.attributes.TargetAttributes = {};
        }
        if (!item.attributes.TargetAttributes[nativeTargetId]) {
          item.attributes.TargetAttributes[nativeTargetId] = {};
        }
        item.attributes.TargetAttributes[nativeTargetId].DevelopmentTeam = quotedAppleTeamId;
        item.attributes.TargetAttributes[nativeTargetId].ProvisioningStyle = 'Automatic';
      });
  }

  return project;
}

function withIosAutomaticSigning(config) {
  return withXcodeProject(config, (config) => {
    const appleTeamId =
      config.ios?.appleTeamId ?? config.extra?.iosAppleTeamId ?? DEFAULT_APPLE_TEAM_ID;
    config.modResults = applyAutomaticSigning(config.modResults, appleTeamId);
    return config;
  });
}

module.exports = withIosAutomaticSigning;

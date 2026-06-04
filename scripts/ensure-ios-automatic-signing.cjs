/**
 * Ensures ios/ uses automatic signing so xcodebuild can create provisioning profiles.
 * Clears DEVELOPMENT_TEAM when profiles are missing so Expo passes -allowProvisioningUpdates.
 */
const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');
const iosDir = path.join(projectRoot, 'ios');

if (!fs.existsSync(iosDir)) {
  process.exit(0);
}

const { IOSConfig } = require('@expo/config-plugins');

const appleTeamId = process.env.IOS_APPLE_TEAM_ID || '4RGCLLCYPJ';
const quotedAppleTeamId = `"${appleTeamId}"`;
const forceBootstrap = process.env.IOS_FORCE_PROVISIONING_BOOTSTRAP === '1';

function applyAutomaticSigning(project) {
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

function clearDevelopmentTeam(project) {
  const targets = IOSConfig.Target.findSignableTargets(project);

  for (const [nativeTargetId, nativeTarget] of targets) {
    IOSConfig.XcodeUtils.getBuildConfigurationsForListId(
      project,
      nativeTarget.buildConfigurationList
    )
      .filter(([, item]) => item.buildSettings.PRODUCT_NAME)
      .forEach(([, item]) => {
        delete item.buildSettings.DEVELOPMENT_TEAM;
      });

    Object.entries(IOSConfig.XcodeUtils.getProjectSection(project))
      .filter(IOSConfig.XcodeUtils.isNotComment)
      .forEach(([, item]) => {
        const attrs = item.attributes?.TargetAttributes?.[nativeTargetId];
        if (attrs) {
          delete attrs.DevelopmentTeam;
        }
      });
  }

  return project;
}

function hasAutomaticSigning(project) {
  const targets = IOSConfig.Target.findSignableTargets(project);

  return targets.every(([, nativeTarget]) =>
    IOSConfig.XcodeUtils.getBuildConfigurationsForListId(
      project,
      nativeTarget.buildConfigurationList
    )
      .filter(([, item]) => item.buildSettings.PRODUCT_NAME)
      .every(([, item]) => item.buildSettings.CODE_SIGN_STYLE === 'Automatic')
  );
}

const project = IOSConfig.XcodeUtils.getPbxproj(projectRoot);
const hadAutomaticSigning = hasAutomaticSigning(project);

applyAutomaticSigning(project);

if (forceBootstrap || !hadAutomaticSigning) {
  clearDevelopmentTeam(project);
  console.log(
    `Automatic signing: Expo will assign team ${appleTeamId} and create provisioning profiles.`
  );
} else {
  console.log(`iOS automatic signing is ready (team ${appleTeamId}).`);
}

fs.writeFileSync(project.filepath, project.writeSync());

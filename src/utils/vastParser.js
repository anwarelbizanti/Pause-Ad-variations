/**
 * Parse VAST XML and extract relevant information
 * @param {string} xmlString - VAST XML string
 * @returns {Object} Parsed VAST data
 */
export function parseVAST(xmlString) {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

    // Check for parsing errors
    const parseError = xmlDoc.querySelector('parsererror');
    if (parseError) {
      throw new Error('Invalid XML format');
    }

    // Extract ALL media files
    const allMediaFiles = Array.from(xmlDoc.querySelectorAll('MediaFile'))
      .map(mediaFile => ({
        url: mediaFile.textContent.trim(),
        type: mediaFile.getAttribute('type'),
        width: mediaFile.getAttribute('width'),
        height: mediaFile.getAttribute('height'),
        delivery: mediaFile.getAttribute('delivery')
      }))
      .filter(file => file.url);

    // Separate video files from image files
    const videoMediaFiles = allMediaFiles.filter(file =>
      file.type?.includes('video') || file.type?.includes('mp4')
    );

    const imageMediaFiles = allMediaFiles.filter(file =>
      file.type?.includes('image')
    );

    // Extract pause ad specific elements
    const pauseAdExtensions = xmlDoc.querySelectorAll('Extension[type="PauseAd"], Extension[type="pauseAd"]');
    const hasPauseAd = pauseAdExtensions.length > 0 || imageMediaFiles.length > 0;

    // Extract tracking URLs
    const trackingEvents = Array.from(xmlDoc.querySelectorAll('Tracking'))
      .map(tracking => ({
        event: tracking.getAttribute('event'),
        url: tracking.textContent.trim()
      }));

    // Extract companion ads (often used for pause ads)
    const companions = Array.from(xmlDoc.querySelectorAll('Companion'))
      .map(companion => ({
        width: companion.getAttribute('width'),
        height: companion.getAttribute('height'),
        staticResource: companion.querySelector('StaticResource')?.textContent.trim(),
        iframeResource: companion.querySelector('IFrameResource')?.textContent.trim(),
        htmlResource: companion.querySelector('HTMLResource')?.textContent.trim()
      }));

    return {
      success: true,
      mediaFiles: allMediaFiles,
      videoMediaFiles,
      imageMediaFiles,
      hasPauseAd,
      companions,
      trackingEvents,
      rawXml: xmlString
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      rawXml: xmlString
    };
  }
}

/**
 * Get the best video media file based on delivery type and format
 * @param {Array} mediaFiles - Array of media file objects
 * @returns {Object|null} Best media file or null
 */
export function getBestMediaFile(mediaFiles) {
  if (!mediaFiles || mediaFiles.length === 0) {
    return null;
  }

  // Prefer progressive delivery over streaming
  const progressive = mediaFiles.find(file =>
    file.delivery === 'progressive' &&
    (file.type?.includes('mp4') || file.type?.includes('video'))
  );

  if (progressive) {
    return progressive;
  }

  // Fallback to first available media file
  return mediaFiles[0];
}

/**
 * Get the pause ad image from VAST
 * @param {Object} parsedVast - Parsed VAST data
 * @returns {string|null} Pause ad image URL or null
 */
export function getPauseAdImage(parsedVast) {
  if (!parsedVast) return null;

  // First, check for image media files (like JPG in the example)
  if (parsedVast.imageMediaFiles && parsedVast.imageMediaFiles.length > 0) {
    return parsedVast.imageMediaFiles[0].url;
  }

  // Fallback to companion ads
  if (parsedVast.companions && parsedVast.companions.length > 0) {
    const companion = parsedVast.companions[0];
    return companion.staticResource || companion.iframeResource || companion.htmlResource;
  }

  return null;
}

/**
 * Fire tracking pixel
 * @param {string} url - Tracking URL
 */
export function fireTrackingPixel(url) {
  if (!url) return;

  const img = new Image();
  img.src = url;
  console.log('Tracking fired:', url);
}

/**
 * Fire tracking events by type
 * @param {Array} trackingEvents - Array of tracking event objects
 * @param {string} eventType - Event type to fire (e.g., 'start', 'pause', 'resume')
 */
export function fireTrackingEvents(trackingEvents, eventType) {
  if (!trackingEvents || trackingEvents.length === 0) return;

  trackingEvents
    .filter(event => event.event === eventType)
    .forEach(event => fireTrackingPixel(event.url));
}


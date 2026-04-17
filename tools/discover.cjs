const onvif = require('node-onvif');

console.log('Starting ONVIF discovery on 192.168.1.12...');

let device = new onvif.OnvifDevice({
  xaddr: 'http://192.168.1.12/onvif/device_service', // default standard port 80
  user : 'admin',
  pass : 'admin'
});

device.init().then((info) => {
  console.log('Device initialized');
  let url = device.getUdpStreamUrl();
  console.log('Extracted RTSP URL:', url);
}).catch((error) => {
  console.log('Failed standard port 80. Trying port 8899...');
  let device2 = new onvif.OnvifDevice({
    xaddr: 'http://192.168.1.12:8899/onvif/device_service', // very common alternative port
    user : 'admin',
    pass : 'admin'
  });
  device2.init().then((info) => {
    let url = device2.getUdpStreamUrl();
    console.log('Extracted RTSP URL (8899):', url);
  }).catch((err) => {
    console.error('Totally failed: ', err.message);
  });
});

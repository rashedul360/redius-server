const dgram = require('dgram');
const radius = require('radius');

const secret = 'enovosoft_radius_secret'; // এটি রাউটারেও দিতে হবে
const server = dgram.createSocket('udp4');

server.on('message', (msg, rinfo) => {
  try {
    const packet = radius.decode({
      packet: msg,
      secret: secret,
    });

    if (packet.code !== 'Access-Request') {
      console.log('Unknown packet type: ' + packet.code);
      return;
    }

    const username = packet.attributes['User-Name'];
    const password = packet.attributes['User-Password'];

    console.log(`--- Login Attempt ---`);
    console.log(`User: ${username} | IP: ${rinfo.address}`);

    // আপনার ডাটাবেস চেক লজিক (Prisma/MongoDB)
    const isValid = username === 'admin' && password === '12345';

    const response_code = isValid ? 'Access-Accept' : 'Access-Reject';

    const response_packet = radius.encode({
      code: response_code,
      secret: secret,
      identifier: packet.identifier,
      attributes: [],
    });

    server.send(
      response_packet,
      0,
      response_packet.length,
      rinfo.port,
      rinfo.address,
      (err) => {
        if (err) console.error('Error sending response:', err);
        else console.log(`Response Sent: ${response_code}`);
      }
    );
  } catch (e) {
    console.error('Failed to decode radius packet:', e);
  }
});

server.on('listening', () => {
  const address = server.address();
  console.log(
    `🚀 RADIUS Server listening ${address.address}:${address.port} (UDP)`
  );
});

server.bind(1812);

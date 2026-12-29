# Sharp TV

Controls Sharp TVs and professional displays over the network.
It was made for the PN-LE901, and most Sharp TVs and displays with a network connection use the same commands.

## Setup

1. Turn on control over the network on the display:
   - On a TV, turn on IP control.
   - On a professional display, set **RS-232C/LAN SELECT** to **LAN**, and turn on the **Telnet Server** in the setup of APPLICATION mode.
2. Turn off all energy-saving features on the display, such as **POWER SAVE MODE**. They stop network control in standby.
3. In Companion, enter the address of the display, and the ID and password that are set on it. The port is 10008 by default.
4. To turn a TV on from standby, send **Network Card ON** at least once while the TV is on.

## Actions

- Standby Power ON and OFF turn the display on and off
- Select the input. Professional displays such as the PN-M and PN-B series have an action of their own.
- Volume, mute and surround
- Channels, AV mode, view mode, closed captions and sleep timer

There are ready-made buttons for all of these.
Not every model supports every action. The connection's log shows when the display refuses a command.

## When the display closes the connection

Displays can close the connection when it is idle. The module then connects and logs in again.
A button pressed in the meantime is sent as soon as the display is ready, but not if that takes more than 5 seconds.

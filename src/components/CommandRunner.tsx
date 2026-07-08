import React, { useState } from 'react';
import { Play, Copy, Terminal, FileText, CheckCircle } from 'lucide-react';

interface Command {
  cmd: string;
  description: string;
  explanation: string;
  simulatedOutput: string;
}

const COMMANDS: Record<string, Command> = {
  ipconfig: {
    cmd: 'ipconfig',
    description: 'Displays all current TCP/IP network configuration values.',
    explanation: 'Used to find your local IP Address, Subnet Mask, and Default Gateway (the router\'s IP). Essential for checking if your device is assigned an IP properly by DHCP.',
    simulatedOutput: `Windows IP Configuration

Ethernet adapter Ethernet0:

   Connection-specific DNS Suffix  . : localdomain
   Link-local IPv6 Address . . . . . : fe80::d904:47a5:19cb:3ffb%4
   IPv4 Address. . . . . . . . . . . : 192.168.1.142
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1`
  },
  ping: {
    cmd: 'ping google.com',
    description: 'Sends ICMP Echo requests to verify connection status and latency.',
    explanation: 'Used to test if a host is reachable across the IP network. Measures the round-trip time for packets sent from the host to a destination computer.',
    simulatedOutput: `Pinging google.com [142.250.190.46] with 32 bytes of data:
Reply from 142.250.190.46: bytes=32 time=14ms TTL=117
Reply from 142.250.190.46: bytes=32 time=12ms TTL=117
Reply from 142.250.190.46: bytes=32 time=15ms TTL=117
Reply from 142.250.190.46: bytes=32 time=13ms TTL=117

Ping statistics for 142.250.190.46:
    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),
Approximate round trip times in milli-seconds:
    Minimum = 12ms, Maximum = 15ms, Average = 13ms`
  },
  tracert: {
    cmd: 'tracert google.com',
    description: 'Traces the route packets take to reach a destination host.',
    explanation: 'Shows each router (hop) your packets pass through to reach the destination. Excellent for isolating where in the network chain a connection is breaking or slowing down.',
    simulatedOutput: `Tracing route to google.com [142.250.190.46]
over a maximum of 30 hops:

  1    <1 ms    <1 ms    <1 ms  192.168.1.1 (Default Gateway)
  2     4 ms     3 ms     3 ms  10.0.0.1
  3    11 ms    10 ms    10 ms  80.239.128.5
  4    13 ms    12 ms    12ms  142.250.190.46

Trace complete.`
  },
  nslookup: {
    cmd: 'nslookup google.com',
    description: 'Queries DNS servers to find IP address mapping for a domain.',
    explanation: 'Tests if your DNS server is working. Translates domain names like "google.com" into its IP address. If pinging an IP works but pinging google.com fails, nslookup helps verify DNS resolution issues.',
    simulatedOutput: `Server:  UnKnown
Address:  192.168.1.1

Non-authoritative answer:
Name:    google.com
Addresses:  2a00:1450:4009:81f::200e
          142.250.190.46`
  }
};

interface CommandRunnerProps {
  onOutputSaved: (cmdName: string, outputText: string) => void;
  savedOutputs: Record<string, string>;
}

export default function CommandRunner({ onOutputSaved, savedOutputs }: CommandRunnerProps) {
  const [activeTab, setActiveTab] = useState<string>('ipconfig');
  const [running, setRunning] = useState<boolean>(false);
  const [terminalText, setTerminalText] = useState<string>('Click "Execute Command" to run diagnostics...');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const selectedCommand = COMMANDS[activeTab];

  const handleExecute = () => {
    setRunning(true);
    setTerminalText(`C:\\Users\\shane> ${selectedCommand.cmd}\nRunning diagnostics...`);
    
    setTimeout(() => {
      setTerminalText(`C:\\Users\\shane> ${selectedCommand.cmd}\n\n${selectedCommand.simulatedOutput}`);
      setRunning(false);
      onOutputSaved(activeTab, selectedCommand.simulatedOutput);
    }, 900);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(terminalText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="bg-elegant-panel border border-elegant-border rounded-xl overflow-hidden shadow-none">
      {/* Terminal Title Header */}
      <div className="bg-[#0c0c0e] px-4 py-3 border-b border-elegant-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-elegant-accent" />
          <span className="font-mono text-xs text-elegant-text-main font-semibold uppercase tracking-wider">IT Sandbox Command Prompt</span>
        </div>
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
          <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
          <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Navigation panel */}
        <div className="md:col-span-4 bg-elegant-bg/40 p-4 border-r border-elegant-border space-y-3">
          <span className="text-[10px] font-mono text-elegant-text-muted uppercase font-semibold block tracking-wider">Day 1 Commands</span>
          <div className="space-y-1.5">
            {Object.keys(COMMANDS).map((key) => {
              const cmd = COMMANDS[key];
              const isSaved = !!savedOutputs[key];
              return (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    setTerminalText(savedOutputs[key] ? `C:\\Users\\shane> ${cmd.cmd}\n\n${savedOutputs[key]}` : `Click "Execute Command" to run ${cmd.cmd}...`);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-mono transition-all flex justify-between items-center ${
                    activeTab === key
                      ? 'bg-elegant-card border-elegant-border text-elegant-accent shadow-sm'
                      : 'bg-transparent border-transparent text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main'
                  }`}
                >
                  <span>{cmd.cmd}</span>
                  {isSaved && <CheckCircle className="w-4 h-4 text-elegant-accent" />}
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-elegant-card/60 rounded-lg border border-elegant-border mt-4">
            <span className="text-[10px] font-mono text-elegant-accent uppercase font-bold block mb-1">Concept Explanation</span>
            <p className="text-[11px] text-elegant-text-sub leading-relaxed font-sans">{selectedCommand.explanation}</p>
          </div>
        </div>

        {/* Output sandbox */}
        <div className="md:col-span-8 p-4 flex flex-col justify-between h-[360px]">
          <div className="flex-1 bg-elegant-bg/80 p-4 rounded-lg font-mono text-xs text-elegant-text-main overflow-y-auto border border-elegant-border leading-relaxed">
            <pre className="whitespace-pre-wrap select-all">{terminalText}</pre>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-[11px] font-sans text-elegant-text-sub flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-elegant-text-muted" />
              <span>{selectedCommand.description}</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-elegant-card hover:bg-elegant-surface active:bg-elegant-bg text-elegant-text-main font-mono text-xs rounded-lg transition-colors flex items-center gap-1.5 border border-elegant-border"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isCopied ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                onClick={handleExecute}
                disabled={running}
                className={`px-4 py-1.5 bg-elegant-accent hover:bg-elegant-accent-hover active:bg-elegant-accent text-elegant-bg font-mono text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  running ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{running ? 'Running...' : 'Execute Command'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

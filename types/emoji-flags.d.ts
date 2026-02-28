declare module 'emoji-flags' {
    interface Flag {
      code: string;
      emoji: string;
      name: string;
      unicode: string;
    }
  
    const data: Flag[];
    export default { data };
  }
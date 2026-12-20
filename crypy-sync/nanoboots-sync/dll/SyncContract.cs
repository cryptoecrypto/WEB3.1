using System;
using System.Collections.Generic;

namespace Crypy.Nanoboots.Sync
{
    public sealed class SyncEnvelope
    {
        public string Contract { get; set; } = "crypy.nanoboots.sync";
        public string Version { get; set; } = "1.0.0";
        public string Type { get; set; } = "";
        public string Sender { get; set; } = "";
        public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
        public IDictionary<string, string> Metadata { get; set; } =
            new Dictionary<string, string>();
    }

    public static class SyncContract
    {
        public static readonly string[] Participants = {
            "BABY","LUCY","ALICE","DOLA","CHAT","MINI","NEXUS","SVT",
            "UNION","HERA","COSMOS","BNB","CRYPY COIN","ICP","SHIBA INU"
        };

        public static readonly string[] Events = {
            "crypy:sync:hello","crypy:sync:state","crypy:sync:request",
            "crypy:sync:ack","crypy:sync:error"
        };

        public static bool IsKnownParticipant(string id)
        {
            if (String.IsNullOrWhiteSpace(id)) return false;
            foreach (var participant in Participants)
                if (String.Equals(participant, id.Trim(), StringComparison.OrdinalIgnoreCase))
                    return true;
            return false;
        }

        public static bool IsKnownEvent(string eventType)
        {
            if (String.IsNullOrWhiteSpace(eventType)) return false;
            foreach (var known in Events)
                if (String.Equals(known, eventType.Trim(), StringComparison.Ordinal))
                    return true;
            return false;
        }
    }
}

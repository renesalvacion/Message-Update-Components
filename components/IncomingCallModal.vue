<template>
  <div
    class="fixed inset-0 flex items-center justify-center z-50"
    :style="{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }"
  >
    <div class="bg-white p-4 rounded-lg shadow-lg w-80 text-center">
      <p class="mb-4 font-semibold">
        {{ messengerStore.incomingCall.video ? 'Video' : 'Voice' }} call from
        User {{ messengerStore.incomingCall.fromUserId }}
      </p>

      <div class="flex justify-around gap-4">
        <button
          :disabled="!offerAvailable"
          @click="acceptIncomingCall"
          class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          Accept
        </button>
        <button
          @click="rejectIncomingCall"
          class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Reject
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useMessengerStore } from '../stores/chat'

const messengerStore = useMessengerStore()

const offerAvailable = computed(() => !!messengerStore.incomingCall?.offer?.sdp)

const acceptIncomingCall = async () => {
  const call = messengerStore.incomingCall
  if (!call?.offer?.sdp) return
  messengerStore.inCall = true
  await messengerStore.acceptCall({ type: call.offer.type.toLowerCase(), sdp: call.offer.sdp }, call.fromUserId)
  messengerStore.incomingCall = null
}

const rejectIncomingCall = () => {
  const call = messengerStore.incomingCall
  if (!call) return
  messengerStore.rejectIncomingCall(call.fromUserId)
  messengerStore.incomingCall = null
  messengerStore.inCall = false
}
</script>
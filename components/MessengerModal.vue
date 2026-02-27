<template>
  <transition name="chat">
    <div
      v-if="chat.isOpen"
      class="fixed bottom-0 sm:bottom-24 z-50 w-full sm:w-80 md:w-96 max-h-[90vh] bg-white rounded-t-lg sm:rounded-lg shadow-xl overflow-hidden"
      :style="{ right: isMobile ? '0px' : `${modalOffset}px` }"
    >
      <!-- Header -->
      <div class="bg-blue-600 text-white p-3 flex justify-between items-center">
        <span class="font-semibold truncate">{{ peopleName }}</span>
        <div class="flex items-center gap-3">
          <!-- Voice Call -->
          <svg
            @click="startVoiceCall"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            class="w-5 h-5 cursor-pointer hover:text-green-300"
          >
            <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.11-.21c1.2.48 2.5.74 3.86.74a1 1 0 011 1V20a1 1 0 01-1 1c-9.39 0-17-7.61-17-17a1 1 0 011-1h3.5a1 1 0 011 1c0 1.36.26 2.66.74 3.86a1 1 0 01-.21 1.11l-2.2 2.2z"/>
          </svg>

          <!-- Video Call -->
          <svg
            @click="startVideoCall"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            class="w-5 h-5 cursor-pointer hover:text-green-300"
          >
            <path d="M17 10.5V7c0-1.1-.9-2-2-2H3C1.9 5 1 5.9 1 7v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-3.5l4 4v-11l-4 4z"/>
          </svg>

          <!-- Close -->
          <button class="cursor-pointer" @click="$emit('close', chat.partnerId)">✕</button>
        </div>
      </div>

      <!-- Loading older messages -->
      <div v-if="isLoadingOlder" class="text-xs text-center text-gray-400">
        Loading older messages...
      </div>

      <!-- Messages -->
      <div ref="messagesEl" @scroll="onScroll" class="p-3 h-72 sm:h-96 overflow-y-auto flex flex-col gap-2">
        <div
          v-for="(msg, i) in formattedMessages"
          :key="msg.id"
          :class="['flex flex-col relative group', msg.isSender ? 'ml-auto' : 'mr-auto']"
        >
          <!-- Message bubble + actions wrapper -->
          <div
            class=" relative flex flex-col max-w-[75%] sm:max-w-[80%]"
            :class="msg.isSender ? 'items-end' : 'items-start'" style="margin-top: 1rem;"
          >
            <!-- Message content -->
<!-- Message content -->
<div
  :class="[ msg.isSender ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-900',
            'px-3 py-2 rounded-lg break-words whitespace-pre-wrap relative']"
  style="min-height: 3rem; "
>
  {{ msg.content }}

  <!-- Permanent reaction display -->
  <div
    v-if="msg.reactiontype"
    class="absolute -bottom-3 right-0 text-sm bg-white rounded-full px-1 shadow"
  >
    {{ reactionEmoji(msg.reactiontype) }}
  </div>
</div>

            <!-- Attachments -->
            <div v-if="msg.attachments?.length" class="mt-1 flex flex-col gap-1">
              <template v-for="att in msg.attachments" :key="att.filepath">
                <img v-if="isImage(att.filename)" :src="att.filepath" class="max-w-xs rounded-lg cursor-pointer" loading="lazy" />
                <a v-else :href="att.filepath" target="_blank" class="text-blue-500 underline text-xs break-words">{{ att.filename }}</a>
              </template>
            </div>

            <!-- Time -->
            <div class="text-[10px] opacity-70 mt-1">{{ formatTime(msg.createdAt) }}</div>

            <!-- Message actions (3 dots) -->
            <div class="absolute top-0 right-0 z-40">
              <button class="text-4-xl  text-xs opacity-70 hover:opacity-100" @click.stop="toggleMenu(Number(i))" style="font-size: 1rem; 
              font-weight: bolder; cursor: pointer;">⋯</button>

              <!-- Dropdown -->
              <div
                v-if="openMenuIndex === i"
                class="absolute right-0 mt-5 bg-white text-black rounded shadow-md text-xs z-50"
              >
                <button class="block px-3 py-1 hover:bg-gray-100 w-full text-left" @click="deleteUserMessage(msg.id)">
                  Delete
                </button>
                <button class="block px-3 py-1 hover:bg-gray-100 w-full text-left" @click="openMenuIndex = null">
                  Cancel
                </button>
              </div>
            </div>

            <!-- Reaction hover menu -->
            <div
              class="absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-2
                     flex gap-2 bg-sky-100 shadow-lg rounded-full px-3 py-2
                     opacity-0 group-hover:opacity-100 hover:opacity-100
                     transition-all duration-200 pointer-events-auto z-50"

            >
              <!-- 👍 Like -->
              <svg @click="reactionTyp(msg.id, 1)" class="w-8 h-8 cursor-pointer text-blue-400 hover:scale-110 transition" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 9V5a3 3 0 00-6 0v4H5a2 2 0 00-2 2v2a2 2 0 002 2h3v6h8l3-8v-4h-5z"/>
              </svg>
              <!-- 😂 Laugh -->
              <svg @click="reactionTyp(msg.id, 3)" class="w-8 h-8 cursor-pointer text-yellow-300 hover:scale-110 transition" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-4 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm8 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm-8 6h8a4 4 0 01-8 0z"/>
              </svg>
              <!-- 😢 Sad -->
              <svg @click="reactionTyp(msg.id, 5)" class="w-8 h-8 cursor-pointer text-yellow-500 hover:scale-110 transition" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-3 9a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm6 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm-7 6a4 4 0 018 0H8z"/>
              </svg>
              <!-- 😡 Angry -->
              <svg @click="reactionTyp(msg.id, 6)" class="w-8 h-8 cursor-pointer text-red-500 hover:scale-110 transition" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-4 9l2-1 2 1-2-2-2 2zm8 0l-2-1-2 1 2-2 2 2zm-8 6h8a3 3 0 00-8 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="border-t p-2 flex items-center gap-2">
        <!-- File / Image Buttons -->
        <svg @click="triggerFileInput('file')" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 cursor-pointer text-gray-500 hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828L18 9.828a4 4 0 10-5.656-5.656L5.757 10.515a6 6 0 108.486 8.486L20.5 12"/>
        </svg>
        <svg @click="triggerFileInput('image')" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 cursor-pointer text-gray-500 hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h18v14H3V5zm0 0l4 4h10l4-4M8 13l2.5 3 3.5-4.5L18 17"/>
        </svg>

        <input type="file" ref="fileInput" class="hidden" @change="onFileChange" />
        <input type="file" ref="imageInput" accept="image/*" class="hidden" @change="onFileChange" />

        <!-- Selected attachments preview -->
        <div v-if="selectedFiles.length" class="p-2 flex flex-wrap gap-2 border-b border-gray-200 max-h-36 overflow-y-auto">
          <div
            v-for="(file, idx) in selectedFiles"
            :key="idx"
            class="relative w-20 h-20 border rounded overflow-hidden flex items-center justify-center bg-gray-50"
          >
            <img v-if="file.type.startsWith('image/')" :src="previewUrl(file)" class="w-full h-full object-cover"/>
            <div v-else class="text-xs text-center px-1 break-words">{{ file.name }}</div>

            <button
              @click="selectedFiles.splice(idx, 1)"
              class="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-700"
              type="button"
            >✕</button>
          </div>
        </div>

        <input
          ref="messageInput"
          v-model="message"
          placeholder="Type a message..."
          class="flex-1 text-sm px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          @keyup.enter="sendMessage"
        />
        <button @click="sendMessage" class="bg-blue-600 p-2 rounded-full text-white hover:bg-blue-700">➤</button>
      </div>
    </div>
  </transition>

  <!-- Call Screen -->
  <CallScreen ref="callScreen" v-if="messengerStore.inCall" />
</template>

  <script setup lang="ts">
  import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
  import { useAuthStore } from '#imports'
  import { useMessengerStore } from '../stores/chat';
  import CallScreen from './CallScreen.vue'
  import { userPeopleStore } from '#imports';

  const props = defineProps<{ chat: any; index: number }>()
  defineEmits(['close'])

  const authStore = useAuthStore()
  const messengerStore = useMessengerStore()

  const message = ref('')
  const selectedFiles = ref<File[]>([])
  const messagesEl = ref<HTMLElement | null>(null)
  const fileInput = ref<HTMLInputElement | null>(null)
  const imageInput = ref<HTMLInputElement | null>(null)
  const isMobile = ref(false)
  const isLoadingOlder = ref(false)
  const openMenuIndex = ref<number | null>(null)
  const callScreen = ref<any>(null)
  const lastScrollAtBottom = ref(true)

  const modalOffset = computed(() => 24 + props.index * 360)

const peopleStore = userPeopleStore()

  const messageInput = ref<HTMLInputElement | null>(null)
  watch(
    () => props.chat, // triggers when chat modal opens/closes
    async (newChat) => {
      if (newChat) {
        await nextTick()           // wait for DOM to render
        messageInput.value?.focus() // now focus works
      }
    },
    { immediate: true }
  )

  // ------------------ Utility ------------------
  const getSessionId = () => authStore.user?.userId

  const reactionEmoji = (type:number|null|undefined) => {
    switch(type){
      case 1: return "👍"
      case 3: return "😂"
      case 5: return "😢"
      case 6: return "😡"
      default: return null
    }
  }

  const previewUrl = (file: File) => window.URL.createObjectURL(file)
  const isImage = (file:string) => /\.(jpg|jpeg|png|gif|webp|avif)$/i.test(file)
  const isImageOnly = (msg:any) => !msg.content?.trim() && msg.attachments?.every((a:any) => a.filetype?.startsWith('image/'))
  const formatTime = (time:string) => time ? new Date(time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ''

  // ------------------ Screen Resize ------------------
  const updateScreen = () => isMobile.value = window.innerWidth < 640
  onMounted(() => {
    updateScreen()
    window.addEventListener('resize', updateScreen)
  })
  onUnmounted(() => window.removeEventListener('resize', updateScreen))

  // ------------------ Messages ------------------
const formattedMessages = computed(() => {
  const userId = getSessionId()
  const msgs = props.chat?.messages || []

  return msgs.map((msg: any) => ({
    ...msg,
    senderId: msg.senderId ?? msg.senderid,
    recipientId: msg.recipientId ?? msg.recipientid,
    createdAt: msg.createdAt ?? msg.createdat,
    isSender: Number(msg.senderId ?? msg.senderid) === Number(userId),
    reactiontype: msg.reactiontype ?? null, // ✅ attach reactionType
    attachments: msg.attachments?.map((a:any) => ({
      ...a,
      filetype: a.filetype?.toLowerCase() || 'application/octet-stream'
    })) || []
  }))
})

  // ------------------ Scroll ------------------
  // ------------------ Scroll ------------------
  const scrollToBottom = async (smooth=false) => {
    await nextTick()
    if (!messagesEl.value) return
    messagesEl.value.scrollTo({ top: messagesEl.value.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  }

  // Track whether user manually scrolled
  let userScrolling = false

  const onScroll = () => {
    if (!messagesEl.value) return
    if (messagesEl.value.scrollTop < 20) loadOlderMessages()
  }

  const loadOlderMessages = async () => {
    if (!props.chat || isLoadingOlder.value) return
    const scrollEl = messagesEl.value
    if (!scrollEl) return
    isLoadingOlder.value = true
    const previousScrollHeight = scrollEl.scrollHeight
    await messengerStore.loadOlderMessages(props.chat.partnerId, Number(getSessionId()))
    await nextTick()
    scrollEl.scrollTop = scrollEl.scrollHeight - previousScrollHeight
    isLoadingOlder.value = false
  }

  // ------------------ Send Messages ------------------
  const triggerFileInput = (type:'file'|'image') => type === 'file' ? fileInput.value?.click() : imageInput.value?.click()
  const onFileChange = (e:Event) => {
    const input = e.target as HTMLInputElement
    if(input.files) selectedFiles.value = Array.from(input.files)
  }

  const sendMessage = async () => {
    if (!props.chat || !Number(props.chat.partnerId)) return
    if (!message.value.trim() && !selectedFiles.value.length) return

    console.log(`send message id: ${Number(props.chat.partnerId) + 1}`);
    
    await messengerStore.initSignalR()
    await messengerStore.sendMessage((props.chat.partnerId), message.value, selectedFiles.value)
    message.value = ''
    selectedFiles.value = []
  }

  // ------------------ Message Reactions ------------------
  const toggleMenu = (index: number ) => {
    openMenuIndex.value = openMenuIndex.value === index ? null : index
  }

const reactionTyp = async (messageId: number, type: number) => {
  // 1️⃣ Call backend / store
  await messengerStore.reactionMessage(messageId, type)

  // 2️⃣ Update the local message for immediate UI feedback
  const msg = props.chat.messages.find((m: any) => m.id === messageId)

  console.log(("Reaction type: " + msg));
  
  if (msg) {
    // Toggle reaction if same emoji clicked
    msg.reactiontype = msg.reactiontype === type ? null : type
  }
}

  const deleteUserMessage = (messageId: number) => {
    /*const userId = getSessionId()
    if (!userId) return*/
    messengerStore.deleteMessage(messageId)
  }

  // ------------------ Calls ------------------
  const startVoiceCall = async () => {
    await messengerStore.startCall(props.chat.partnerId, false)

    if (callScreen.value?.remoteVideo && messengerStore.remoteStream) {
      callScreen.value.remoteVideo.srcObject = messengerStore.remoteStream
    }
  }

  const startVideoCall = async () => {
    console.log("StartVideoCall partner ID: " + Number(props.chat.partnerId));
    
    await messengerStore.startCall(Number(props.chat.partnerId), true)

    if (callScreen.value?.remoteVideo && messengerStore.remoteStream) {
      callScreen.value.remoteVideo.srcObject = messengerStore.remoteStream
    }
  }

  const acceptIncomingCall = async () => {
    const call = messengerStore.incomingCall
    if (!call?.offer?.sdp) return
    try {
      const remoteEl = callScreen.value?.remoteVideo
      await messengerStore.acceptCall({ type: call.offer.type.toLowerCase(), sdp: call.offer.sdp }, call.fromUserId, remoteEl)
    } catch (err) {
      console.error("Error accepting call:", err)
    }
  }

  const rejectIncomingCall = () => {
    const call = messengerStore.incomingCall
    if (!call) return
    messengerStore.rejectIncomingCall(call.fromUserId)
    messengerStore.incomingCall = null
    messengerStore.inCall = false
    messengerStore.remoteStream = null
    messengerStore.localStream?.getTracks().forEach(track => track.stop())
    messengerStore.localStream = null
  }

  // ------------------ Smart Auto Scroll ------------------
  // Smart scroll when messages change
  // ------------------ Smart Auto Scroll ------------------
  watch(
    () => props.chat?.messages,
    async (newMessages, oldMessages) => {
      if (!messagesEl.value) return

      const scrollEl = messagesEl.value
      const prevScrollHeight = scrollEl.scrollHeight
      const prevScrollTop = scrollEl.scrollTop

      // Only consider REAL messages (skip temp messages & self-sent)
      const realNewMessages = newMessages.filter((m:any) => !m.isTemp && m.senderId !== getSessionId())
      const realOldMessages = oldMessages?.filter((m:any) => !m.isTemp && m.senderId !== getSessionId()) || []

      lastScrollAtBottom.value = prevScrollHeight - prevScrollTop - scrollEl.clientHeight < 50

      await nextTick()
      await nextTick() // allow images/media to render

      const newScrollHeight = scrollEl.scrollHeight

      if (realNewMessages.length > realOldMessages.length && !lastScrollAtBottom.value) {
        // Older messages prepended
        scrollEl.scrollTop = newScrollHeight - prevScrollHeight + prevScrollTop
      } else if (lastScrollAtBottom.value) {
        // Auto-scroll only for REAL incoming messages
        scrollEl.scrollTop = scrollEl.scrollHeight
      }
    },
    { deep: true }
  )
  // ------------------ Initial Load ------------------
  watch(
    () => props.chat?.partnerId,
    async (pid) => {
      if (!pid) return
      const userId = getSessionId()
      if (!userId) return
      await messengerStore.viewMessagePerson(Number(userId), Number(pid))
      await nextTick()
      await scrollToBottom(false)
    },
    { immediate: true }
  )

  const localChat = ref({ ...props.chat }) // shallow copy

  watch(
    () => props.chat,
    (newChat) => {
      localChat.value = { ...newChat } // update local copy
    },
    { deep: true, immediate: true }
  )

const peopleName = ref("")
  onMounted(async() => {
    console.log("OpenChat: " + await messengerStore.openChats);
    await peopleStore.getRecipientName(props.chat.partnerId)
    peopleName.value = peopleStore.name
  })

  

  watch(
    () => props.chat?.isOpen,
    (newVal, oldVal) => {
      console.log("chat.isOpen changed:", oldVal, "→", newVal)
    },
    { immediate: true }
  )
  // ------------------ Reactive offer ------------------
  const offerAvailable = computed(() => !!messengerStore.incomingCall?.offer?.sdp)
  </script>
    <style scoped>
    .chat-enter-active, .chat-leave-active{transition: all 0.25s ease;}
    .chat-enter-from, .chat-leave-to{opacity:0; transform:translateY(10px);}
    img{display:block; max-width:100%; height:auto;}


    /* Base pop when hover container appears */
    .react-pop {
      animation: popIn 0.25s ease-out forwards;
      transform-origin: bottom center;
    }

    /* Floating idle motion (FB vibe) */
    .react-pop:hover {
      animation: float 0.8s ease-in-out infinite;
    }

    /* Stagger delay like Facebook */
    .react-pop:nth-child(1) { animation-delay: 0s; }
    .react-pop:nth-child(2) { animation-delay: 0.05s; }
    .react-pop:nth-child(3) { animation-delay: 0.1s; }
    .react-pop:nth-child(4) { animation-delay: 0.15s; }

    @keyframes popIn {
      0% {
        transform: translateY(10px) scale(0.6);
        opacity: 0;
      }
      80% {
        transform: translateY(-2px) scale(1.05);
      }
      100% {
        transform: translateY(0) scale(1);
        opacity: 1;
      }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0) scale(1.1); }
      50% { transform: translateY(-6px) scale(1.15); }
    }

    .react-pop:hover {
      animation: float 0.8s ease-in-out infinite, wiggle 0.4s ease-in-out;
    }

    @keyframes wiggle {
      0% { rotate: 0deg; }
      25% { rotate: -6deg; }
      50% { rotate: 6deg; }
      75% { rotate: -4deg; }
      100% { rotate: 0deg; }
    }


    </style>
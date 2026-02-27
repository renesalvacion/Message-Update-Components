import { defineStore } from 'pinia'
import axios from 'axios'
import { useAuthStore } from '#imports'


export const userPeopleStore = defineStore('people', {
  state: () => ({
    ids: [] as any [],
    id: [] as Number [],
    name: ""
  }),

  getters: {
        apiUrl : () => {
        const config = useRuntimeConfig()
        return config.public.apiBase
    }
  },

  actions: {
    async idChat(){
            const authStore = useAuthStore()
            const senderId = authStore.user?.userId
        try {
            const response = await axios.get(`https://localhost:5257/api/chat/People-history/${senderId}`,{
            withCredentials : true
        })

        this.ids = response.data.people
        console.log("People ", this.ids );
        
        } catch (error) {
            console.log("Error ", error);
            
        }
    },

async peopleName() {
    try {
        const idsToFetch = this.ids.map(Number);

        const response = await axios.get(
            'https://localhost:5000/api/User/People-names',
            {
                params: { userIds: idsToFetch },
                paramsSerializer: params => {
                    return params.userIds
                        .map(id => `userIds=${id}`)
                        .join("&");
                },
                withCredentials: true
            }
        );

        console.log("NAME:", response.data.users);
    } catch (error) {
        console.log("Error fetching names:", error);
    }
},

async getRecipientName(userId: number){
    try {
        const response = await axios.get(`${this.apiUrl}/api/User/recipientName/${userId}`)
        this.name = response.data
        console.log("Name: " + response.data);
        
    } catch (error) {
        console.log(error);
        
    }
}

  }
})

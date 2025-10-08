import axios from 'axios'

const BASE_URL = 'https://pokeapi.co/api/v2'

export const fetchPokemonList = async (offset: number = 0) => {
  const { data } = await axios.get(`${BASE_URL}/pokemon?offset=${offset}&limit=20`)
  return data
}

export const fetchPokemonDetail = async (name: string) => {
  const { data } = await axios.get(`${BASE_URL}/pokemon/${name}`)
  return data
}

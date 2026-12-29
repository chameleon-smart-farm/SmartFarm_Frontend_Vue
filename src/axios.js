import axios from "axios";
import JSEncrypt from "jsencrypt";
import router from "./router";

// axios 설정
// let base_url = "https://localhost:8080";
let base_url = process.env.VUE_APP_API_BASE_URL;

// public_axios : access token이 필요 없는 api를 위한 axios 객체
let public_axios = axios.create({
    baseURL : base_url,
    withCredentials : true,
    headers: {
        'Content-Type': 'application/json; charset=utf-8'
    }
});

// user_axios : access token이 필요한 api를 위한 axios 객체
let user_axios = axios.create({
    baseURL : base_url,
    withCredentials : true,
    headers: {
        'Content-Type': 'application/json; charset=utf-8'
    }
});

// user_axios request interceptor 설정 : header에 access token 설정
user_axios.interceptors.request.use(
    function (config) {
        config.headers.Authorization = "Bearer " + access_token;
        return config;
    },
    function (e) {
        return Promise.reject(e);
    }
);

// user_axios response interceptor 설정 : 401 에러 및 토큰 재설정 처리
user_axios.interceptors.response.use(
    function (response) {
        return response;
    },
    function (e) {
    
		/**
         * 토큰 만료 오류
         * 401 에러와 함께 새로운 토큰이 왔다면 기존의 access_token 값에 덮어 씌우고 다시 메서드 요청
         * 401 에러와 함께 새로운 토큰이 오지 않았다면 로그인 페이지로 이동
         * 400 ~ 599 에러라면 에러 메시지 출력
         */

        if(e.status === 401 && e.response.data.new_access_token !=null){
            set_access_token(e.response.data.new_access_token);
     
            // Axios가 HTTP 요청을 보낼 때 사용했던 요청 설정 정보를 담고 있는 객체
            const originalRequest = e.config;
            
            // 재요청 결과를 원래 API 호출자에게 전달
            return user_axios(originalRequest);

        }else if(e.status === 401 && !e.response.data?.new_access_token ){
            router.push({
                name : "Login"
            })
        }
        
        // 해결하지 못한 오류를 API 호출자에게 전달
        return Promise.reject(e);    
    }
)

// access token 설정
let access_token = "";
console.log("axios.js : " + access_token)

export function set_access_token(set_access_token){
    access_token = set_access_token;
}

// Request Payload 암호화
function encrypt_payload_data(data) {
    const crypt = new JSEncrypt();
    crypt.setPublicKey(process.env.VUE_APP_PUBLIC_KEY.replace(/\\n/g, '\n'))

    // Encrypt data
    const encrypt_data = crypt.encrypt(
        typeof data === 'string' ? data : JSON.stringify(data)
    );
    // console.log( "암호화 데이터 : " + encrypt_data)
    return encrypt_data
}

/**
 *  API 정의
 */

// 회원가입 - 시리얼 번호 확인
export function confirm_serial(data){
    return public_axios.post('/user/serial',encrypt_payload_data(data), {
        headers: {
            'Content-Type': 'text/plain', // 시리얼 번호만 문자열로 전송
        }
    });
}

// 회원가입 - 사용자 정보 입력 + 농장 정보 입력
export function sign_up(data){
    return public_axios.post('/user/sign_up', encrypt_payload_data(data));
}

// 로그인
export async function login(data) {
    await public_axios.post('/login', encrypt_payload_data(data))
        .then((response) => {
            access_token = response.data.access_token;
        })
}

// 사용자 이름 받아오기
export function get_name() {

    return user_axios.get('/get_name')

    // return user_axios.get('/get_name', {
    //     headers : {
    //         "Authorization" : "Bearer " + access_token
    //     }
    // })
}

// fcm token 전송
export function update_fcm_token(fcm_data) {
    return user_axios.put('/fcm/update_fcm_token', encrypt_payload_data(fcm_data))
}

// 토큰 테스트
export function test() {
    return user_axios.get('/test')
}

// 농장 목록 가져오기
export function get_house_name_list() {
    return user_axios.get('/house/name_list')
}

// 기존 농장 추가하기
export function add_house(data) {
    return user_axios.put('/house/update', data)
}

// 농장 기상청 데이터 가져오기
export function get_weather_info(house_id){
    return user_axios.get('/house_status/get_weather_info/' + house_id)
}

// 예약 정보 리스트 가져오기
export function get_reservation_list(house_id) {
    return user_axios.get('/reservation/list/' + house_id)
}

// 예약 정보 입력하기
export function post_reservation(house_id, data) {
    return user_axios.post('/reservation/insert/' + house_id, data)
}

// 사용자 정보 받아오기
export function get_user_info() {
    return user_axios.get('/user/info')
}

// 사용자 정보 수정
export function put_user_info(data) {
    return user_axios.put('/user/update', encrypt_payload_data(data))
}

// 농장 정보 조회
export function get_house_info() {
    return user_axios.get('/house/info')
}

// 농장 정보 수정
export function put_house_info(data) {
    return user_axios.put('/house/update', data)
}

// 센서 목록 가져오기
export function get_sensor_list(house_id) {
    return user_axios.get('/house_status/user_sensor_list/' + house_id)
}

// 센서 데이터 가져오기
export function get_sensor_info(sensor_kind, house_id){
    return user_axios.get('/house_status/' + sensor_kind + '/get_double_sensor_info/' + house_id)
}

// // 온도 데이터 조회 : PLC 온도, 기상청 온도, 3시간 평균 온도 리스트 받아오기
// export function get_house_tem_info(house_id) {
//     return user_axios.get('/house_status/tem_info/' + house_id,  {
//         headers : {
//             "Authorization" : "Bearer " + access_token
//         }
//     })
// }

// 기기 목록 가져오기
export function get_machine_list(house_id) {
    return user_axios.get('/house_machine/user_machine_list/' + house_id)
}

// 기기 상태 조회 메서드
export function get_machine_info(machine_kind, house_id) {
    return user_axios.get('/house_machine/' + machine_kind + '/status/' + house_id)
}

// 기기 조작하기
export function post_machine_on_off(house_id, machine_kind, data) {
    return user_axios.post('/house_machine/' + machine_kind + '/operate/' + house_id, data)
}

// 사용자 세팅 가져오기
export function get_user_setting_info(setting_kind, house_id) {
    return user_axios.get('/house_machine/' + setting_kind + '/user_status/' + house_id)
}

// 사용자 세팅 수정하기
export function post_user_setting(house_id, setting_kind, data) {
    return user_axios.post('/house_machine/' + setting_kind + '/user_operate/' + house_id, data)
}

// // 모터 상태 조회 메서드
// export function get_motor_info(house_id) {
//     return user_axios.get('/house_machine/motor/status/' + house_id,  {
//         headers : {
//             "Authorization" : "Bearer " + access_token
//         }
//     })
// }

// // 모터 on/off 메서드
// export function post_motor_on_off(house_id, data) {
//     return user_axios.post('/house_machine/motor/on_off/' + house_id, data,  {
//         headers : {
//             "Authorization" : "Bearer " + access_token
//         }
//     })
// }
# **SmartFarm-Frontend**

카멜레온 SMART FARM 프론트 Repo

<br>

# 시작 방법

## 사전 설치

- `npm install -g @vue/cli` : vue.js 템플릿 설치를 도와주는 패키지
- `npm install vue-router` : vue-router 설치
- `npm i axios` : axios 설치
- node.js LTS버전 설치
- `npm i bootstrap-icons` : icon 라이브러리 설치

<br>

```bash
## 서버 시작 명령어
npm run serve
```

# **폴더/파일 구조**

- assets : 구현에 필요한 image, gif 파일
- pages : 각 페이지
- router : 이동할 페이지를 등록한 index 파일
- store : 전역 변수를 정의한 index 파일
- axios.js : 백엔드와 통신하기 위한 메서드들을 정의한 axios 파일
- Dockerfile : jenkins에서 사용하는 Dockerfile (현재 사용 X)

# 페이지

- House : 농장 추가, 농장 기기, 농장 센서 관련 페이지
- Login : 로그인, 회원 가입, 비밀번호 찾기, 농장 선택 페이지
- Reservation : 스케줄링 관련 페이지 (현재 사용 X)
- User : MyPage, 사용자 설정 페이지
- MainPage : 기상청 온도 페이지이자 농장 선택 후 처음에 보여지는 페이지 (기상청 기능 구현 X)
- MenuPage : 메뉴 페이지

## House

- SerialCheck : 농장 추가 전 보유하고 있는 농장의 시리얼 번호를 확인하는 페이지
    
     <img src="src/images/image.png" width="300">
    

- AddHouse : 보유하고 있는 농장을 앱에 등록시키는 페이지
    
    <img src="src/images/image-1.png" width="300">
    

- HouseSenser : 사용자가 보유하고 있는 농장에 설치된 센서 목록과 상태를 확인하는 페이지

<img src="src/images/image-2.png" width="300">  <img src="src/images/image-3.png" width="300">

- HouseMachine : 사용자가 보유하고 있는 농장에 설치된 기기 목록과 상태를 조작하는 페이지

<p align="center"><img src="src/images/image-4.png" width="30%"> <img src="src/images/image-5.png" width="30%"> <img src="src/images/image-6.png" width="30%"></p>





## Login

- LoginPage : 아이디와 비밀번호를 입력해 로그인하는 페이지
    
    <img src="src/images/image-7.png" width="300">
    
- SelectHousePage : 상태를 알고자 하는 농장을 선택하는 페이지
    
    <img src="src/images/image-8.png" width="300">
    
- PreSignUpPage : 회원가입 전 시리얼 번호를 입력해 보유하고 있는 농장을 확인하는 페이지
    
    <img src="src/images/image-9.png" width="300">
    

- SignUpPage : 회원가입 정보와 함께 보유하고 있는 농장의 정보를 입력하는 페이지
    
    <img src="src/images/image-10.png" width="300">
    

## User

- UserSettingPage : 사용자가 원하는 농장의 적절한 기준을 설정하는 페이지
    
    → 설정한 기준에 따라 기기가 자동으로 동작한다.
    

<img src="src/images/image-11.png" width="300"><img src="src/images/image-12.png" width="300">



- MyPage : 사용자 정보를 보고 수정할 수 있는 페이지

<img src="src/images/image-13.png" width="300"><img src="src/images/image-14.png" width="300">



## Main & Menu

- MainPage : 농장 선택 직후 보이는 페이지이자 해당 농장 지역의 기상청 정보를 보여주는 페이지
    
    <img src="src/images/image-15.png" width="300">
    
- MenuPage : 네비 바에 없는 페이지들로 이동할 수 있는 페이지

    <img src="src/images/image-20.png" width="300">

# 핵심 로직 정리

## Request Payload 암호화

![alt text](src/images/image-16.png)

- Jsencrypt : RSA 방식에 주로 사용하는 암호화 라이브러리
    
    ```bash
    npm install jsencrypt
    ```
    
- axios.js : public key를 이용해 데이터를 암호화하는 공용 메서드 추가
    
    ```jsx
    import JSEncrypt from "jsencrypt";
    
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
    
    // 로그인
    export async function login(data) {
        await user_axios.post('/login', encrypt_payload_data(data))
            .then((response) => {
                access_token = response.data.access_token;
            })
    }
    ```
    

### 결과

Request Payload에 암호화된 데이터가 전달된다.

![alt text](src/images/image-17.png)

## Axios 토큰 갱신 동작 과정

![alt text](src/images/image-18.png)

Request Interceptor와 Response Interceptor는 모두 Vue의 axios에 정의되어 있다.

- 페이지 : axios.js에 정의된 API 메서드를 호출한다.
    
    ```jsx
    // 농장의 기상청 정보를 받아옴
    const getWeatherInfo = async () => {
    
      try {
        const response = await get_weather_info(store.state.house_id)
    
        temperature.value = response.data.weather_tem;
        wind_speed.value = response.data.weather_wind;
        weather_status.value = response.data.weather_status;
        weather_preci.value = response.data.weather_preci;
        humidity.value = response.data.weather_hum;
    
      } catch (e) {
        console.log("MainPage 에러 : " + e.message);
      }
    
    }
    ```
    
- `interceptors.request` : 각 header의 Authorization에 access token을 등록한다.
    
    ```jsx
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
    ```
    
- `interceptors.response` : 에러가 도착했을 때 에러의 status에 따라 access token 재할당 등의 로직을 처리한다.
    - 401에러 + new_access_token이 존재할 때 : refresh_token을 통해 new_access_token을 전달받은 것으로 new_access_token을 저장한 후 error.config를 이용해 재요청 후 호출자에게 전달
    - 401에러 + new_access_token이 없을 때 : refresh_token도 만료되었기 때문에 재로그인을 해야 하므로 로그인 페이지로 이동시킨다.
    - 그 외의 400~599 에러 : 호출자에게 에러를 반환한다.
    
    ```jsx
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
    ```
    

## 디자인 요소

- 스피너 (App.vue) : store/index.js에 정의된 localStorage의 `loading`의 true/false에 따라 표시된다.
    
    ```html
    <!-- 로딩 스피너 -->
    <SpinnerBar :loading="loading_status"></SpinnerBar>
    ```
    
    ```jsx
    export default createStore({
    		...
        state : {
           ...
            loading : false,
        },
    ```
    
- 스켈레톤 (MyPage/ListHouseMachine, StatusPage) : 페이지에 정의된 지역 변수인 `loading`의 true/false에 따라 표시된다.
    
    ```html
    <!-- 로딩 중일 때 스켈레톤 -->
    <div v-if="loading" class="row">
        <div class="col-md-4 col-sm-6 mb-4 mt-4">
        <div class="skeleton-card">
            <div class="skeleton-title"></div>
            <div class="skeleton-status"></div>
        </div>
        </div>
    </div>
    ```
    
    ```jsx
    // 로딩
    const loading = ref(true);
    ```
    
- 팝업 (LoginPage) : 페이지에 정의된 지역 변수인 `ifFalse`의 true/false에 따라 표시된다.
    
    ```html
    <!-- 로그인 실패 팝업 -->
    <div class="alert_class grid">
      <div v-if="ifFalse" class="alert alert-danger flex_item_center" >
        {{ error_msg }}
      </div>
    </div>
    ```
    
    ```jsx
    // 로그인 실패시 팝업을 띄울 변수
    const ifFalse = ref(false);
    const error_msg = ref('');
    ```
    


## Firebase 알림을 위한 Android 연결

- 앱 최초 실행 시 Firebase 서버로부터 FCM Device Token을 발급받는다.
- Spring Boot 서버에 Device Token을 저장하려면 사용자 ID와 함께 전달해야 한다.
- 사용자 ID는 로그인 이후 확인할 수 있으므로, Vue에서 **로그인 후 Spring Boot에 Device Token을 사용자 ID와 함께 전달한다.**
    
    → 이를 위해 Android에서 Vue로 FCM Device Token을 전달해 주어야 한다. 
    
- Firebase 설정 및 알림 수신은 Android에서 처리하며, **Device Token은 Android → Vue → Spring Boot 순서로 전달한다.**

![alt text](src/images/image-19.png)

- Android의 `getFCMToken` : Android의 SharedPreferences에 저장된 device_token을 반환하는 메서드
    
    → Android에 정의되어 있으며 vue에서 호출한다.
    
    ```kotlin
    class FCMWebAppInterface(private val mContext: Context){
        @JavascriptInterface
        fun getFCMToken() : String? {
            val sharedPref = mContext.getSharedPreferences("fcm_prefs", Context.MODE_PRIVATE)
            val token = sharedPref.getString("device_token", null)
    
            Log.d("getFCMToken", "new Token: $token")
            return token;
        }
    }
    ```
    

- Vue의 `sendFCMToken` : Android 환경일 때 `getFCMToken` 메서드를 호출해 device_token을 가져온 후 Spring Boot에 전달한다.
    
    ```jsx
    const sendFCMToken = async () => {
        if (window.Android && typeof window.Android.getFCMToken === 'function') {
            try {
                // Android 앱의 메서드 호출
                const device_token = window.Android.getFCMToken();
                window.alert('sendFCMToken : FCM 토큰 수신 : ' + device_token)
    
                const fcm_data = {"device_token": device_token}
                
                //axios 통신으로 token 전달
                await update_fcm_token(fcm_data)
    
                console.log('sendFCMToken : FCM 토큰 서버 전달 완료');
    
            } catch (error) {
                console.error('sendFCMToken : Native 앱에서 FCM 토큰 가져오기 오류 : ', error);
            }
        } else {
            // Android 인터페이스가 없으면 웹 브라우저 환경이거나 오류
            console.log('sendFCMToken : 앱이 아닌 웹 브라우저 환경입니다. ');
        }
    }
    
    sendFCMToken()
    ```
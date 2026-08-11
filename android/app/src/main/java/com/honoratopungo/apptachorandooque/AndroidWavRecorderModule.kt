package com.honoratopungo.apptachorandooque

import android.Manifest
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.net.Uri
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.RandomAccessFile
import java.util.concurrent.atomic.AtomicBoolean

class AndroidWavRecorderModule(
  private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {
  private val sampleRate = 16000
  private val channelConfig = AudioFormat.CHANNEL_IN_MONO
  private val audioFormat = AudioFormat.ENCODING_PCM_16BIT
  private val channelCount = 1
  private val bitsPerSample = 16

  private var recorder: AudioRecord? = null
  private var outputFile: File? = null
  private var recordingThread: Thread? = null
  private var startedAtMillis = 0L
  private val isRecording = AtomicBoolean(false)

  override fun getName(): String = "AndroidWavRecorder"

  @ReactMethod
  fun startRecording(promise: Promise) {
    try {
      if (isRecording.get()) {
        promise.resolve(outputFile?.let { Uri.fromFile(it).toString() } ?: "")
        return
      }

      if (
        ContextCompat.checkSelfPermission(reactContext, Manifest.permission.RECORD_AUDIO) !=
          PackageManager.PERMISSION_GRANTED
      ) {
        promise.reject("E_PERMISSION", "Permissao para acessar o microfone negada")
        return
      }

      val minBufferSize = AudioRecord.getMinBufferSize(sampleRate, channelConfig, audioFormat)
      if (minBufferSize <= 0) {
        promise.reject("E_BUFFER", "Falha ao obter buffer minimo de audio")
        return
      }

      val bufferSize = minBufferSize * 2
      val audioRecord = AudioRecord(
        MediaRecorder.AudioSource.MIC,
        sampleRate,
        channelConfig,
        audioFormat,
        bufferSize
      )

      if (audioRecord.state != AudioRecord.STATE_INITIALIZED) {
        audioRecord.release()
        promise.reject("E_RECORDER", "Falha ao inicializar gravador PCM")
        return
      }

      val file = File(reactContext.cacheDir, "audio_${System.currentTimeMillis()}.wav")
      RandomAccessFile(file, "rw").use { wav ->
        wav.setLength(0)
        writeWavHeader(wav, 0)
      }

      recorder = audioRecord
      outputFile = file
      startedAtMillis = System.currentTimeMillis()
      isRecording.set(true)

      audioRecord.startRecording()
      recordingThread = Thread {
        writePcmAudio(audioRecord, file, bufferSize)
      }.apply {
        name = "AndroidWavRecorder"
        start()
      }

      promise.resolve(Uri.fromFile(file).toString())
    } catch (error: Exception) {
      cleanupRecorder()
      promise.reject("E_START_RECORDING", error.message, error)
    }
  }

  @ReactMethod
  fun stopRecording(promise: Promise) {
    try {
      if (!isRecording.get()) {
        promise.reject("E_NOT_RECORDING", "Nenhuma gravacao em andamento")
        return
      }

      isRecording.set(false)
      recorder?.stop()
      recordingThread?.join(1500)
      cleanupRecorder()

      val file = outputFile
      if (file == null || !file.exists()) {
        promise.reject("E_FILE", "Falha ao obter arquivo WAV gravado")
        return
      }

      updateWavHeader(file)

      val result = Arguments.createMap()
      result.putString("uri", Uri.fromFile(file).toString())
      result.putDouble("duration", (System.currentTimeMillis() - startedAtMillis) / 1000.0)
      promise.resolve(result)
    } catch (error: Exception) {
      cleanupRecorder()
      promise.reject("E_STOP_RECORDING", error.message, error)
    }
  }

  @ReactMethod
  fun isRecording(promise: Promise) {
    promise.resolve(isRecording.get())
  }

  private fun writePcmAudio(audioRecord: AudioRecord, file: File, bufferSize: Int) {
    val buffer = ByteArray(bufferSize)

    RandomAccessFile(file, "rw").use { wav ->
      wav.seek(44)

      while (isRecording.get()) {
        val read = audioRecord.read(buffer, 0, buffer.size)
        if (read > 0) {
          wav.write(buffer, 0, read)
        }
      }
    }
  }

  private fun updateWavHeader(file: File) {
    val dataSize = (file.length() - 44).coerceAtLeast(0).toInt()

    RandomAccessFile(file, "rw").use { wav ->
      wav.seek(0)
      writeWavHeader(wav, dataSize)
    }
  }

  private fun writeWavHeader(wav: RandomAccessFile, dataSize: Int) {
    val byteRate = sampleRate * channelCount * bitsPerSample / 8
    val blockAlign = channelCount * bitsPerSample / 8

    wav.writeBytes("RIFF")
    writeIntLE(wav, 36 + dataSize)
    wav.writeBytes("WAVE")
    wav.writeBytes("fmt ")
    writeIntLE(wav, 16)
    writeShortLE(wav, 1)
    writeShortLE(wav, channelCount)
    writeIntLE(wav, sampleRate)
    writeIntLE(wav, byteRate)
    writeShortLE(wav, blockAlign)
    writeShortLE(wav, bitsPerSample)
    wav.writeBytes("data")
    writeIntLE(wav, dataSize)
  }

  private fun writeIntLE(wav: RandomAccessFile, value: Int) {
    wav.write(value and 0xff)
    wav.write((value shr 8) and 0xff)
    wav.write((value shr 16) and 0xff)
    wav.write((value shr 24) and 0xff)
  }

  private fun writeShortLE(wav: RandomAccessFile, value: Int) {
    wav.write(value and 0xff)
    wav.write((value shr 8) and 0xff)
  }

  private fun cleanupRecorder() {
    recorder?.release()
    recorder = null
    recordingThread = null
  }
}
